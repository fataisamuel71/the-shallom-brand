import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import AdminSidebar from "../components/AdminSidebar";

type DateRange = "7" | "14" | "28" | "90" | "custom";

interface AnalyticsData {
  success: boolean;
  days: number;

  overview: {
    totalVisitors: number;
    activeUsers: number;
    pageViews: number;
    averageEngagementSeconds: number;
  };

  dailyActivity: {
    date: string;
    activeUsers: number;
    pageViews: number;
  }[];

  popularPages: {
    page: string;
    views: number;
  }[];

  trafficSources: {
    source: string;
    sessions: number;
  }[];

  popularCategories: {
    category: string;
    views: number;
  }[];

  popularProducts: {
    productId: string;
    productName: string;
    category: string;
    views: number;
  }[];

  deviceAnalytics: {
    device: string;
    activeUsers: number;
  }[];

  countryAnalytics: {
    country: string;
    activeUsers: number;
  }[];

  stateAnalytics: {
    state: string;
    activeUsers: number;
  }[];

  conversionAnalytics: {
    addToCart: number;
    whatsappOrders: number;
    purchases: number;
  };

  revenueAnalytics: {
    totalRevenue: number;
    successfulTransactions: number;
    averageOrderValue: number;
    dailyRevenue: {
      date: string;
      revenue: number;
    }[];
  };
}
function WebsiteAnalytics() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState<DateRange>("7");
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [error, setError] = useState("");
  const [startDate, setStartDate] = useState("");
const [endDate, setEndDate] = useState("");

const [appliedStartDate, setAppliedStartDate] = useState("");
const [appliedEndDate, setAppliedEndDate] = useState("");


  useEffect(() => {
  let isActive = true;

  const loadAnalytics = async (showLoading = false) => {
    if (showLoading) {
      setLoading(true);
    }

    setError("");

    try {
      // 1. Verify administrator
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!isActive) return;

      if (!user) {
        navigate("/admin/login");
        return;
      }

      const { data: admin, error: adminError } = await supabase
        .from("admin_users")
        .select("role")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!isActive) return;

      if (adminError || !admin) {
        await supabase.auth.signOut();
        navigate("/admin/login");
        return;
      }

      // 2. Request real analytics from Supabase Edge Function
      const { data, error: analyticsError } =
        await supabase.functions.invoke("get-website-analytics", {
          body:
  dateRange === "custom"
    ? {
        startDate: appliedStartDate,
        endDate: appliedEndDate,
      }
    : {
        days: Number(dateRange),
      },
        });

      if (!isActive) return;

      if (analyticsError) {
        throw new Error(analyticsError.message);
      }

      if (!data?.success) {
        throw new Error(
          data?.error || "Unable to retrieve website analytics.",
        );
      }

      setAnalytics(data as AnalyticsData);
    } catch (err) {
      if (!isActive) return;

      console.error("Website analytics error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading analytics.",
      );
    } finally {
      if (isActive && showLoading) {
        setLoading(false);
      }
    }
  };

  // Initial analytics fetch
  loadAnalytics(true);

  // Automatically refresh every 5 minutes
  const refreshInterval = window.setInterval(() => {
    loadAnalytics(false);
  }, 5 * 60 * 1000);

  // Clean up when leaving the analytics page
  return () => {
    isActive = false;
    window.clearInterval(refreshInterval);
  };
}, [navigate, dateRange, appliedStartDate, appliedEndDate]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/admin/login");
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    if (minutes === 0) {
      return `${remainingSeconds}s`;
    }

    return `${minutes}m ${remainingSeconds}s`;
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F0FA]">
        <p className="text-lg font-semibold text-[#571C7A]">
          Loading website analytics...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F0FA]">
      <div className="flex min-h-screen flex-col md:flex-row">
        <AdminSidebar onLogout={handleLogout} />

        <main className="min-w-0 flex-1 px-6 py-10 md:px-10">
          <div className="mx-auto max-w-7xl">

            {/* Page Heading */}
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <h1 className="text-3xl font-bold text-[#571C7A]">
                  Website Analytics
                </h1>

                <p className="mt-2 text-gray-600">
                  Understand how visitors interact with The Shallom Brand.
                </p>
              </div>

          <select
  value={dateRange}
  onChange={(event) => {
    const value = event.target.value as DateRange;

    setDateRange(value);

    if (value !== "custom") {
      setAppliedStartDate("");
      setAppliedEndDate("");
    }
  }}
  className="rounded-lg border border-purple-200 bg-white px-4 py-3 text-sm font-medium text-[#571C7A] outline-none focus:border-[#8B5BA5]"
>
  <option value="7">Last 7 Days</option>
  <option value="14">Last 14 Days</option>
  <option value="28">Last 28 Days</option>
  <option value="90">Last 90 Days</option>
  <option value="custom">Custom Date Range</option>
</select>

{dateRange === "custom" && (
  <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
    <div>
      <label className="mb-1 block text-sm font-medium text-[#571C7A]">
        Start Date
      </label>

      <input
        type="date"
        value={startDate}
        onChange={(event) => setStartDate(event.target.value)}
        className="rounded-lg border border-purple-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#8B5BA5]"
      />
    </div>

    <div>
      <label className="mb-1 block text-sm font-medium text-[#571C7A]">
        End Date
      </label>

      <input
        type="date"
        value={endDate}
        onChange={(event) => setEndDate(event.target.value)}
        className="rounded-lg border border-purple-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#8B5BA5]"
      />
    </div>

    <button
      onClick={() => {
        if (!startDate || !endDate) {
          setError("Please select both start and end dates.");
          return;
        }

        if (startDate > endDate) {
          setError("Start date cannot be later than end date.");
          return;
        }

        setAppliedStartDate(startDate);
        setAppliedEndDate(endDate);
        setError("");
      }}
      className="rounded-lg bg-[#571C7A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#71349A]"
    >
      Apply Dates
    </button>
  </div>
)}
            </div>

            {/* Error Message */}
            {error && (
              <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
                <p className="font-semibold">
                  Unable to load analytics
                </p>

                <p className="mt-2">{error}</p>

                <button
                  onClick={() => setDateRange(dateRange)}
                  className="mt-3 font-semibold underline"
                >
                  Try again
                </button>
              </div>
            )}

            {/* Website Overview */}
            {analytics && (
              <>
                <section className="mt-8">
                  <h2 className="mb-5 text-xl font-bold text-[#571C7A]">
                    Website Overview
                  </h2>

                  <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

                    {[
                      {
                        title: "Total Visitors",
                        value: analytics.overview.totalVisitors.toLocaleString(),
                        description: "Unique users during this period",
                      },
                      {
                        title: "Active Users",
                        value: analytics.overview.activeUsers.toLocaleString(),
                        description: "Users who engaged with your website",
                      },
                      {
                        title: "Page Views",
                        value: analytics.overview.pageViews.toLocaleString(),
                        description: "Total pages viewed",
                      },
                      {
                        title: "Average Engagement",
                        value: formatDuration(
                          analytics.overview.averageEngagementSeconds,
                        ),
                        description: "Average engagement time per active user",
                      },
                    ].map((card) => (
                      <div
                        key={card.title}
                        className="rounded-xl bg-white p-6 shadow-sm"
                      >
                        <h3 className="font-semibold text-gray-700">
                          {card.title}
                        </h3>

                        <p className="mt-4 text-3xl font-bold text-[#571C7A]">
                          {card.value}
                        </p>

                        <p className="mt-2 text-xs text-gray-500">
                          {card.description}
                        </p>
                      </div>
                    ))}

                  </div>
                </section>

                {/* Visitor Activity */}
                <section className="mt-8 rounded-xl bg-white p-6 shadow-sm">
                  <h2 className="text-xl font-bold text-[#571C7A]">
                    Visitor Activity
                  </h2>

                  <p className="mt-2 text-sm text-gray-500">
                    Daily visitors and page views.
                  </p>

                  {analytics.dailyActivity.length > 0 ? (
                    <div className="mt-6 overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="border-b bg-purple-50 text-[#571C7A]">
                          <tr>
                            <th className="p-3">Date</th>
                            <th className="p-3">Active Users</th>
                            <th className="p-3">Page Views</th>
                          </tr>
                        </thead>

                        <tbody>
                          {analytics.dailyActivity.map((item) => (
                            <tr
                              key={item.date}
                              className="border-b border-purple-50"
                            >
                              <td className="p-3">
                                {item.date}
                              </td>

                              <td className="p-3">
                                {item.activeUsers.toLocaleString()}
                              </td>

                              <td className="p-3">
                                {item.pageViews.toLocaleString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="mt-6 text-sm text-gray-500">
                      No visitor activity data is available yet.
                    </p>
                  )}
                </section>

                {/* Popular Pages and Categories */}
                <div className="mt-8 grid gap-8 xl:grid-cols-2">

                  <section className="rounded-xl bg-white p-6 shadow-sm">
                    <h2 className="text-xl font-bold text-[#571C7A]">
                      Most Viewed Pages
                    </h2>

                    <p className="mt-2 text-sm text-gray-500">
                      Pages receiving the most views.
                    </p>

                    {analytics.popularPages.length > 0 ? (
                      <div className="mt-6 space-y-4">
                        {analytics.popularPages.map((item) => (
                          <div
                            key={item.page}
                            className="flex items-center justify-between gap-4 border-b border-purple-50 pb-3"
                          >
                            <p className="break-all text-sm text-gray-700">
                              {item.page}
                            </p>

                            <span className="shrink-0 font-bold text-[#571C7A]">
                              {item.views.toLocaleString()} views
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-6 text-sm text-gray-500">
                        No page data available yet.
                      </p>
                    )}
                  </section>

                  <section className="rounded-xl bg-white p-6 shadow-sm">
  <h2 className="text-xl font-bold text-[#571C7A]">
    Popular Categories
  </h2>

  <p className="mt-2 text-sm text-gray-500">
    Discover which product categories attract the most interest.
  </p>

  {analytics.popularCategories.length > 0 ? (
    <div className="mt-6 space-y-4">
      {analytics.popularCategories.map((item) => (
        <div
          key={item.category}
          className="flex items-center justify-between gap-4 border-b border-purple-50 pb-3"
        >
          <p className="text-sm font-medium text-gray-700">
            {item.category}
          </p>

          <span className="shrink-0 font-bold text-[#571C7A]">
            {item.views.toLocaleString()} views
          </span>
        </div>
      ))}
    </div>
  ) : (
    <p className="mt-6 text-sm text-gray-500">
      No category data is available yet.
    </p>
  )}
</section>
 </div>

{/* Popular Products */}
<section className="mt-8 rounded-xl bg-white p-6 shadow-sm">
  <h2 className="text-xl font-bold text-[#571C7A]">
    Popular Products
  </h2>

  <p className="mt-2 text-sm text-gray-500">
    Products receiving the most image views from visitors.
  </p>

  {analytics.popularProducts.length > 0 ? (
    <div className="mt-6 overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b bg-purple-50 text-[#571C7A]">
          <tr>
            <th className="p-3">Product</th>
            <th className="p-3">Category</th>
            <th className="p-3">Image Views</th>
          </tr>
        </thead>

        <tbody>
          {analytics.popularProducts.map((item) => (
            <tr
              key={item.productId}
              className="border-b border-purple-50"
            >
              <td className="p-3 font-medium text-gray-700">
                {item.productName}
              </td>

              <td className="p-3 text-gray-600">
                {item.category}
              </td>

              <td className="p-3 font-bold text-[#571C7A]">
                {item.views.toLocaleString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <p className="mt-6 text-sm text-gray-500">
      No product view data is available yet.
    </p>
  )}
</section>

          {/* Device Analytics */}
<section className="mt-8 rounded-xl bg-white p-6 shadow-sm">
  <h2 className="text-xl font-bold text-[#571C7A]">
    Device Analytics
  </h2>

  <p className="mt-2 text-sm text-gray-500">
    Devices visitors use to access your website.
  </p>

  {analytics.deviceAnalytics.length > 0 ? (
    <div className="mt-6 grid gap-4 sm:grid-cols-3">
      {analytics.deviceAnalytics.map((item) => (
        <div
          key={item.device}
          className="rounded-lg bg-[#F5F0FA] p-5"
        >
          <p className="text-sm font-medium capitalize text-gray-600">
            {item.device}
          </p>

          <p className="mt-3 text-2xl font-bold text-[#571C7A]">
            {item.activeUsers.toLocaleString()}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            Active users
          </p>
        </div>
      ))}
    </div>
  ) : (
    <p className="mt-6 text-sm text-gray-500">
      No device data is available yet.
    </p>
  )}
</section>

{/* Country Analytics */}
<section className="mt-8 rounded-xl bg-white p-6 shadow-sm">
  <h2 className="text-xl font-bold text-[#571C7A]">
    Visitor Locations by Country
  </h2>

  <p className="mt-2 text-sm text-gray-500">
    Countries where your website visitors are located.
  </p>

  {analytics.countryAnalytics.length > 0 ? (
    <div className="mt-6 space-y-4">
      {analytics.countryAnalytics.map((item) => (
        <div
          key={item.country}
          className="flex items-center justify-between gap-4 border-b border-purple-50 pb-3"
        >
          <p className="text-sm font-medium text-gray-700">
            {item.country}
          </p>

          <span className="font-bold text-[#571C7A]">
            {item.activeUsers.toLocaleString()} users
          </span>
        </div>
      ))}
    </div>
  ) : (
    <p className="mt-6 text-sm text-gray-500">
      No country data is available yet.
    </p>
  )}
</section>

{/* Nigerian State Analytics */}
<section className="mt-8 rounded-xl bg-white p-6 shadow-sm">
  <h2 className="text-xl font-bold text-[#571C7A]">
    Visitors by Nigerian State
  </h2>

  <p className="mt-2 text-sm text-gray-500">
    See which Nigerian states generate the most website traffic.
  </p>

  {analytics.stateAnalytics.length > 0 ? (
    <div className="mt-6 space-y-4">
      {analytics.stateAnalytics.map((item) => (
        <div
          key={item.state}
          className="flex items-center justify-between gap-4 border-b border-purple-50 pb-3"
        >
          <p className="text-sm font-medium text-gray-700">
            {item.state}
          </p>

          <span className="font-bold text-[#571C7A]">
            {item.activeUsers.toLocaleString()} users
          </span>
        </div>
      ))}
    </div>
  ) : (
    <p className="mt-6 text-sm text-gray-500">
      No Nigerian state data is available yet.
    </p>
  )}
</section>

{/* Conversion Analytics */}
<section className="mt-8 rounded-xl bg-white p-6 shadow-sm">
  <h2 className="text-xl font-bold text-[#571C7A]">
    Conversion Analytics
  </h2>

  <p className="mt-2 text-sm text-gray-500">
    Track important actions visitors take on your website.
  </p>

  <div className="mt-6 grid gap-5 sm:grid-cols-3">
    {[
      {
        title: "Add to Cart",
        value: analytics.conversionAnalytics.addToCart,
        description: "Products added to cart",
      },
      {
        title: "WhatsApp Orders",
        value: analytics.conversionAnalytics.whatsappOrders,
        description: "WhatsApp order actions",
      },
      {
        title: "Purchases",
        value: analytics.conversionAnalytics.purchases,
        description: "Successful purchase events",
      },
    ].map((item) => (
      <div
        key={item.title}
        className="rounded-lg bg-[#F5F0FA] p-5"
      >
        <h3 className="font-semibold text-gray-700">
          {item.title}
        </h3>

        <p className="mt-3 text-3xl font-bold text-[#571C7A]">
          {item.value.toLocaleString()}
        </p>

        <p className="mt-2 text-xs text-gray-500">
          {item.description}
        </p>
      </div>
    ))}
  </div>

  <p className="mt-4 text-xs text-gray-500">
    These figures represent recorded events, not necessarily unique customers.
  </p>
</section>

{/* Revenue Analytics */}
<section className="mt-8 rounded-xl bg-white p-6 shadow-sm">
  <h2 className="text-xl font-bold text-[#571C7A]">
    Revenue Analytics
  </h2>

  <p className="mt-2 text-sm text-gray-500">
    Monitor revenue generated from successful payments.
  </p>

  {(() => {
    const formatCurrency = (amount: number) =>
      new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency: "NGN",
        maximumFractionDigits: 0,
      }).format(amount);

    return (
      <>
        <div className="mt-6 grid gap-5 sm:grid-cols-3">
          <div className="rounded-lg bg-[#F5F0FA] p-5">
            <h3 className="font-semibold text-gray-700">
              Total Revenue
            </h3>

            <p className="mt-3 text-2xl font-bold text-[#571C7A]">
              {formatCurrency(
                analytics.revenueAnalytics.totalRevenue,
              )}
            </p>
          </div>

          <div className="rounded-lg bg-[#F5F0FA] p-5">
            <h3 className="font-semibold text-gray-700">
              Successful Transactions
            </h3>

            <p className="mt-3 text-2xl font-bold text-[#571C7A]">
              {analytics.revenueAnalytics.successfulTransactions.toLocaleString()}
            </p>
          </div>

          <div className="rounded-lg bg-[#F5F0FA] p-5">
            <h3 className="font-semibold text-gray-700">
              Average Order Value
            </h3>

            <p className="mt-3 text-2xl font-bold text-[#571C7A]">
              {formatCurrency(
                analytics.revenueAnalytics.averageOrderValue,
              )}
            </p>
          </div>
        </div>

        <div className="mt-8">
          <h3 className="font-semibold text-[#571C7A]">
            Daily Revenue
          </h3>

          {analytics.revenueAnalytics.dailyRevenue.length > 0 ? (
            <div className="mt-4 space-y-4">
              {analytics.revenueAnalytics.dailyRevenue.map((item) => (
                <div
                  key={item.date}
                  className="flex items-center justify-between gap-4 border-b border-purple-50 pb-3"
                >
                  <p className="text-sm text-gray-700">
                    {item.date}
                  </p>

                  <span className="font-bold text-[#571C7A]">
                    {formatCurrency(item.revenue)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-gray-500">
              No daily revenue data is available yet.
            </p>
          )}
        </div>
      </>
    );
  })()}
</section>

                {/* Traffic Sources */}
                <section className="mt-8 rounded-xl bg-white p-6 shadow-sm">
                  <h2 className="text-xl font-bold text-[#571C7A]">
                    Traffic Sources
                  </h2>

                  <p className="mt-2 text-sm text-gray-500">
                    Discover where your website visitors come from.
                  </p>

                  {analytics.trafficSources.length > 0 ? (
                    <div className="mt-6 space-y-4">
                      {analytics.trafficSources.map((item) => (
                        <div
                          key={item.source}
                          className="flex items-center justify-between gap-4 border-b border-purple-50 pb-3"
                        >
                          <p className="text-sm text-gray-700">
                            {item.source}
                          </p>

                          <span className="font-bold text-[#571C7A]">
                            {item.sessions.toLocaleString()} sessions
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-6 text-sm text-gray-500">
                      No traffic source data is available yet.
                    </p>
                  )}
                </section>
              </>
            )}

          </div>
        </main>
      </div>
    </div>
  );
}

export default WebsiteAnalytics;