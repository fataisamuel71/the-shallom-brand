import { createClient } from "@supabase/supabase-js";
import { importPKCS8, SignJWT } from "jose";

interface PaidOrder {
  total_amount: number | string | null;
  payment_reference: string | null;
  paid_at: string | null;
}

interface GoogleAnalyticsReportRow {
  dimensionValues: {
    value: string;
  }[];
  metricValues: {
    value: string;
  }[];
}

interface GoogleAnalyticsReport {
  rows?: GoogleAnalyticsReportRow[];
  error?: {
    message?: string;
  };
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // 1. Check administrator authentication
    const authHeader = req.headers.get("Authorization");

    if (!authHeader) {
      throw new Error("Missing authorization header");
    }

    const token = authHeader.replace("Bearer ", "");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const authClient = createClient(supabaseUrl, anonKey);

    const {
      data: { user },
      error: authError,
    } = await authClient.auth.getUser(token);

    if (authError || !user) {
      throw new Error("Unauthorized. Please sign in again.");
    }

    // 2. Confirm the user is an administrator
    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    const { data: admin, error: adminError } = await adminClient
      .from("admin_users")
      .select("role")
      .eq("user_id", user.id)
      .maybeSingle();

    if (
  adminError ||
  !admin ||
  !["admin", "setup_admin"].includes(admin.role)
) {
      return new Response(
        JSON.stringify({ error: "Administrator access required." }),
        {
          status: 403,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        },
      );
    }

    // 3. Read the Google credentials
    const credentialsString = Deno.env.get(
      "GOOGLE_SERVICE_ACCOUNT_JSON",
    );

    const propertyId = Deno.env.get("GA4_PROPERTY_ID");

    if (!credentialsString || !propertyId) {
      throw new Error("Google Analytics configuration is incomplete.");
    }

    const credentials = JSON.parse(credentialsString);

    // 4. Generate a Google access token
    const privateKey = await importPKCS8(
      credentials.private_key,
      "RS256",
    );

    const jwt = await new SignJWT({
      scope: "https://www.googleapis.com/auth/analytics.readonly",
    })
      .setProtectedHeader({ alg: "RS256", typ: "JWT" })
      .setIssuer(credentials.client_email)
      .setAudience("https://oauth2.googleapis.com/token")
      .setIssuedAt()
      .setExpirationTime("1h")
      .sign(privateKey);

    const tokenResponse = await fetch(
      "https://oauth2.googleapis.com/token",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
          assertion: jwt,
        }),
      },
    );

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok) {
      throw new Error(
        tokenData.error_description || "Google authentication failed.",
      );
    }

    const googleAccessToken = tokenData.access_token;

    // 5. Get the selected date range
const requestBody = await req.json().catch(() => ({}));

const allowedRanges = [7, 14, 28, 90];

let days = 7;

let dateRanges: {
  startDate: string;
  endDate: string;
}[];

let revenueStartDate: Date;
let revenueEndDate: Date;

const customStart = requestBody.startDate;
const customEnd = requestBody.endDate;

if (customStart || customEnd) {
  // Validate custom dates
  const isValidDate = (value: unknown): value is string => {
    if (typeof value !== "string") return false;

    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return false;
    }

    const parsed = new Date(`${value}T00:00:00.000Z`);

    return (
      !Number.isNaN(parsed.getTime()) &&
      parsed.toISOString().slice(0, 10) === value
    );
  };

  if (!isValidDate(customStart) || !isValidDate(customEnd)) {
    throw new Error("Please provide valid custom start and end dates.");
  }

  if (customStart > customEnd) {
    throw new Error("Start date cannot be later than end date.");
  }

  const today = new Date().toISOString().slice(0, 10);

  if (customEnd > today) {
    throw new Error("End date cannot be in the future.");
  }

  // Calculate selected number of days
  const start = new Date(`${customStart}T00:00:00.000Z`);
  const end = new Date(`${customEnd}T00:00:00.000Z`);

  days =
    Math.floor((end.getTime() - start.getTime()) / 86400000) + 1;

  // Google Analytics date range
  dateRanges = [
    {
      startDate: customStart,
      endDate: customEnd,
    },
  ];

  // Revenue date range
  revenueStartDate = new Date(`${customStart}T00:00:00.000Z`);

  revenueEndDate = new Date(`${customEnd}T23:59:59.999Z`);

} else {
  // Preset date ranges
  days = allowedRanges.includes(Number(requestBody.days))
    ? Number(requestBody.days)
    : 7;

  dateRanges = [
    {
      startDate: `${days}daysAgo`,
      endDate: "today",
    },
  ];

  revenueStartDate = new Date();

  revenueStartDate.setUTCDate(
    revenueStartDate.getUTCDate() - days,
  );

  revenueStartDate.setUTCHours(0, 0, 0, 0);

  revenueEndDate = new Date();

  revenueEndDate.setUTCHours(23, 59, 59, 999);
}

// Retrieve verified revenue
const { data: paidOrders, error: revenueError } = await adminClient
  .from("orders")
  .select("total_amount, payment_reference, paid_at")
  .eq("payment_status", "paid")
  .not("payment_reference", "is", null)
  .not("paid_at", "is", null)
  .gte("paid_at", revenueStartDate.toISOString())
  .lte("paid_at", revenueEndDate.toISOString());

if (revenueError) {
  throw new Error("Unable to retrieve revenue analytics.");
}

// Prepare Revenue Analytics//
const totalRevenue = (paidOrders || []).reduce(
  (total, order) => total + Number(order.total_amount || 0),
  0,
);

const successfulTransactions = paidOrders?.length || 0;

const averageOrderValue =
  successfulTransactions > 0
    ? totalRevenue / successfulTransactions
    : 0;

// Calculate daily revenue
const revenueByDate = (paidOrders || []).reduce(
  (acc: Record<string, number>, order: PaidOrder) => {
    if (!order.paid_at) return acc;

    const date = new Date(order.paid_at).toISOString().slice(0, 10);

    acc[date] =
      (acc[date] || 0) + Number(order.total_amount || 0);

    return acc;
  },
  {},
);

const dailyRevenue = Object.entries(revenueByDate)
  .map(([date, revenue]) => ({
    date,
    revenue,
  }))
  .sort((a, b) => a.date.localeCompare(b.date));

const revenueAnalytics = {
  totalRevenue,
  successfulTransactions,
  averageOrderValue,
  dailyRevenue,
};

   // 6. Helper for requesting Google Analytics reports
const getReport = async (
  metrics: string[],
  dimensions: string[],
  limit = 100,
  orderMetric?: string,
  dimensionFilter?: Record<string, unknown>,
): Promise<GoogleAnalyticsReport> => {
  const response = await fetch(
    `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${googleAccessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        dateRanges,
        metrics: metrics.map((name) => ({ name })),
        dimensions: dimensions.map((name) => ({ name })),
        limit,
        ...(dimensionFilter ? { dimensionFilter } : {}),
        ...(orderMetric
          ? {
              orderBys: [
                {
                  metric: { metricName: orderMetric },
                  desc: true,
                },
              ],
            }
          : {}),
      }),
    },
  );

  const result = await response.json() as GoogleAnalyticsReport;

  if (!response.ok) {
    throw new Error(
      result.error?.message || "Unable to retrieve analytics report.",
    );
  }

  return result;
};

    // 7. Retrieve analytics reports
    const [
      overview,
      dailyReport,
      pagesReport,
      sourcesReport,
      popularCategoriesReport,
      popularProductsReport,
      deviceReport,
      countryReport, 
      conversionReport,
      stateReport,
    ] = await Promise.all([
      getReport(
        [
          "totalUsers",
          "activeUsers",
          "screenPageViews",
          "userEngagementDuration",
        ],
        [],
      ),

      getReport(
        ["activeUsers", "screenPageViews"],
        ["date"],
        100,
      ),

      getReport(
        ["screenPageViews"],
        ["pagePath"],
        10,
        "screenPageViews",
      ),

      getReport(
        ["sessions"],
        ["sessionSourceMedium"],
        10,
        "sessions",
      ),
      getReport(
  ["eventCount"],
  ["eventName", "customEvent:category_name"],
  100,
  "eventCount",
  {
    filter: {
      fieldName: "eventName",
      stringFilter: {
        matchType: "EXACT",
        value: "view_category",
      },
    },
  },
),
getReport(
  ["eventCount"],
  [ "eventName",
    "customEvent:item_id",
    "customEvent:item_name",
    "customEvent:item_category",
  ],
  100,
  "eventCount",
),
getReport(
  ["activeUsers"],
  ["deviceCategory"],
  10,
  "activeUsers",
),
getReport(["activeUsers"], ["country"], 100, "activeUsers"),
getReport(
  ["eventCount"],
  ["eventName"],
  100,
  "eventCount",
),
getReport(
  ["activeUsers"],
  ["region"],
  100,
  "activeUsers",
  {
    filter: {
      fieldName: "country",
      stringFilter: {
        matchType: "EXACT",
        value: "Nigeria",
      },
    },
  },
),
    ]);

    // 8. Prepare overview figures
    const values = overview.rows?.[0]?.metricValues || [];

    const totalVisitors = Number(values[0]?.value || 0);
    const activeUsers = Number(values[1]?.value || 0);
    const pageViews = Number(values[2]?.value || 0);
    const engagementDuration = Number(values[3]?.value || 0);

    const averageEngagementSeconds = activeUsers > 0
      ? Math.round(engagementDuration / activeUsers)
      : 0;

    // 9. Prepare daily activity
    const dailyActivity = (dailyReport.rows || []).map((row: GoogleAnalyticsReportRow) => ({
      date: row.dimensionValues[0].value,
      activeUsers: Number(row.metricValues[0].value),
      pageViews: Number(row.metricValues[1].value),
    }));

    // 10. Prepare popular pages
    const popularPages = (pagesReport.rows || []).map((row: GoogleAnalyticsReportRow) => ({
      page: row.dimensionValues[0].value,
      views: Number(row.metricValues[0].value),
    }));

    // 11. Prepare traffic sources
    const trafficSources = (sourcesReport.rows || []).map((row: GoogleAnalyticsReportRow) => ({
      source: row.dimensionValues[0].value,
      sessions: Number(row.metricValues[0].value),
    }));

    // 12. Prepare popular categories
const popularCategories = (popularCategoriesReport.rows || [])
  .filter(
    (row: GoogleAnalyticsReportRow) =>
      row.dimensionValues[0].value === "view_category" &&
      row.dimensionValues[1].value !== "(not set)"
  )
  .map((row: GoogleAnalyticsReportRow) => ({
    category: row.dimensionValues[1].value,
    views: Number(row.metricValues[0].value),
  }));

// 13.  Prepare Popular products
  const popularProducts = (popularProductsReport.rows || [])
  .filter(
    (row: GoogleAnalyticsReportRow) =>
    row.dimensionValues[0].value === "view_product_image" &&
    row.dimensionValues[1].value !== "(not set)" &&
    row.dimensionValues[2].value !== "(not set)" &&
    row.dimensionValues[3].value !== "(not set)"
  )
  .map((row: GoogleAnalyticsReportRow) => ({
    productId: row.dimensionValues[1].value,
    productName: row.dimensionValues[2].value,
    category: row.dimensionValues[3].value,
    views: Number(row.metricValues[0].value),
  }));

// 14. Prepare device analytics
const deviceAnalytics = (deviceReport.rows || []).map((row: GoogleAnalyticsReportRow) => ({
  device: row.dimensionValues[0].value,
  activeUsers: Number(row.metricValues[0].value),
}));

//15. Prepare country analytics
const countryAnalytics = (countryReport.rows || []).map((row: GoogleAnalyticsReportRow) => ({
  country: row.dimensionValues[0].value,
  activeUsers: Number(row.metricValues[0].value),
}));

// 17. Prepare Nigerian state analytics
const stateAnalytics = (stateReport.rows || [])
  .filter(
    (row: GoogleAnalyticsReportRow) =>
      row.dimensionValues[0].value !== "(not set)",
  )
  .map((row: GoogleAnalyticsReportRow) => ({
    state: row.dimensionValues[0].value,
    activeUsers: Number(row.metricValues[0].value),
  }));

// 18. Prepare conversion analytics
const conversionEvents = (conversionReport.rows || []).map((row: GoogleAnalyticsReportRow) => ({
  eventName: row.dimensionValues[0].value,
  eventCount: Number(row.metricValues[0].value),
}));
// 19. Prepare conversion Analytics
const conversionAnalytics = {
  addToCart: conversionEvents.find(
    (event: { eventName: string; eventCount: number }) => event.eventName === "add_to_cart",
  )?.eventCount || 0,

  whatsappOrders: conversionEvents.find(
    (event: { eventName: string; eventCount: number }) => event.eventName === "whatsapp_order",
  )?.eventCount || 0,

  purchases: conversionEvents.find(
    (event: { eventName: string; eventCount: number }) => event.eventName === "purchase",
  )?.eventCount || 0,
};
    // 20. Return the analytics data
    return new Response(
      JSON.stringify({
        success: true,
        days,
        overview: {
          totalVisitors,
          activeUsers,
          pageViews,
          averageEngagementSeconds,
        },
        dailyActivity,
        popularPages,
        trafficSources,
        popularCategories,
        popularProducts,
        deviceAnalytics,
        countryAnalytics,
        stateAnalytics,
        conversionAnalytics,
        revenueAnalytics,
      }),
      {
        status: 200,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      },
    );
  } catch (error) {
    console.error("Analytics error:", error);

    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error
          ? error.message
          : "An unexpected error occurred.",
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      },
    );
  }
});