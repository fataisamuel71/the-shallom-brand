import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

import Home from "./pages/Home";
import CategoryPage from "./pages/CategoryPage";
import { CartProvider } from "./context/CartContext";
import CartPage from "./pages/CartPage";
import Checkout from "./pages/Checkout";
import { useEffect, useRef } from "react";
import { useCart } from "./context/CartContext";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import AddProduct from "./pages/AddProduct";
import ManageProducts from "./pages/ManageProducts";
import EditProduct from "./pages/EditProduct";
import Inventory from "./pages/Inventory";
import WebsiteAnalytics from "./pages/WebsiteAnalytics";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Orders from "./pages/Orders";
import ArchivedOrders from "./pages/ArchivedOrders";
import PaymentCallback from "./pages/PaymentCallback";
import OrderTracking from "./pages/OrderTracking";
import { supabase } from "./lib/supabase";

// Google Analytics type declaration
declare global {
  interface Window {
    gtag?: (
      command: "event",
      eventName: string,
      eventParams?: Record<
        string,
        | string
        | number
        | boolean
        | null
        | undefined
        | object
      >
    ) => void;
  }
}

function CartNotification() {
  const { notification, setNotification } = useCart();

  useEffect(() => {
    if (!notification) return;

    const timer = setTimeout(() => {
      setNotification("");
    }, 3000);

    return () => clearTimeout(timer);
  }, [notification, setNotification]);

  if (!notification) return null;

  return (
    <div className="fixed right-5 top-5 z-50 rounded-lg bg-green-600 px-6 py-4 text-white shadow-xl">
      ✓ {notification}
    </div>
  );
}

// Check whether the current visitor is an administrator
async function isAuthenticatedAdmin(): Promise<boolean> {
  const { data: { session }, error } =
    await supabase.auth.getSession();

  if (error || !session?.user) {
    return false;
  }

  const { data: admin, error: adminError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", session.user.id)
    .maybeSingle();

  if (adminError) {
    console.error("Admin detection failed:", adminError);
    return true;
  }

  return !!admin;
}

// Google Analytics Tracker
function GoogleAnalyticsTracker() {
  const location = useLocation();
  const lastTrackedPage = useRef("");

  useEffect(() => {
    let cancelled = false;

    const trackPageView = async () => {
      // Do not track admin pages.
      if (location.pathname.startsWith("/admin")) {
        return;
      }

      // Exclude authenticated administrators.
      const isAdmin = await isAuthenticatedAdmin();

      if (cancelled || isAdmin) {
        return;
      }

      // Prevent duplicate page views.
      const pageKey = `${location.key}-${location.pathname}`;

      if (lastTrackedPage.current === pageKey) {
        return;
      }

      lastTrackedPage.current = pageKey;

      // Avoid sending private tracking tokens to Google Analytics.
      const safePath = location.pathname.replace(
        /^\/track\/[^/]+$/,
        "/track/:trackingToken"
      );

      // Send page view to Google Analytics.
      if (typeof window.gtag === "function") {
        window.gtag("event", "page_view", {
          page_title: document.title,
          page_location: `${window.location.origin}${safePath}`,
          page_path: safePath,
        });
      }
    };

    trackPageView();

    return () => {
      cancelled = true;
    };
  }, [location.pathname, location.key]);

  return null;
}

// Existing Supabase Visitor Tracker
function VisitorTracker() {
  const location = useLocation();
  const lastTrackedVisit = useRef("");

  useEffect(() => {
    let cancelled = false;

    const trackVisit = async () => {
      // Do not track visits to admin pages.
      if (location.pathname.startsWith("/admin")) {
        return;
      }

      // Exclude authenticated administrators.
      const isAdmin = await isAuthenticatedAdmin();

      if (cancelled || isAdmin) {
        return;
      }

      const visitKey = `${location.key}-${location.pathname}`;

      if (lastTrackedVisit.current === visitKey) {
        return;
      }

      lastTrackedVisit.current = visitKey;

      try {
        let visitorId = localStorage.getItem("shallom_visitor_id");

        if (!visitorId) {
          visitorId = crypto.randomUUID();
          localStorage.setItem("shallom_visitor_id", visitorId);
        }

        const { error } = await supabase.functions.invoke(
          "track-website-visit",
          {
            body: {
              visitor_id: visitorId,
              page_path: location.pathname,
            },
          }
        );

        if (error) {
          console.error("Visitor tracking failed:", error);
        }
      } catch (error) {
        console.error("Visitor tracking error:", error);
      }
    };

    trackVisit();

    return () => {
      cancelled = true;
    };
  }, [location.pathname, location.key]);

  return null;
}

function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <CartNotification />

        <GoogleAnalyticsTracker />
        <VisitorTracker />

        <Routes>
          <Route path="/" element={<Home />} />

          <Route path="/cart" element={<CartPage />} />

          <Route path="/checkout" element={<Checkout />} />

          <Route
            path="/payment/callback"
            element={<PaymentCallback />}
          />

          <Route
            path="/track/:trackingToken"
            element={<OrderTracking />}
          />

          <Route
            path="/category/:categoryName"
            element={<CategoryPage />}
          />

          <Route path="/admin/login" element={<AdminLogin />} />

          <Route
            path="/admin/forgot-password"
            element={<ForgotPassword />}
          />

          <Route
            path="/admin/reset-password"
            element={<ResetPassword />}
          />

          <Route path="/admin" element={<AdminDashboard />} />

          <Route path="/admin/orders" element={<Orders />} />

          <Route
  path="/admin/archived-orders"
  element={<ArchivedOrders />}
/>

          <Route path="/admin/add-product" element={<AddProduct />} />

          <Route path="/admin/products" element={<ManageProducts />} />

          <Route path="/admin/inventory" element={<Inventory />} />

          <Route
  path="/admin/analytics"
  element={<WebsiteAnalytics />}
/>

          <Route
            path="/admin/products/:id/edit"
            element={<EditProduct />}
          />
        </Routes>
      </BrowserRouter>
    </CartProvider>
  );
}

export default App;