import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import AdminSidebar from "../components/AdminSidebar";

function AdminDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAdminAccess = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        navigate("/admin/login");
        return;
      }

      const { data: admin, error } = await supabase
        .from("admin_users")
        .select("role")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error || !admin) {
        await supabase.auth.signOut();
        navigate("/admin/login");
        return;
      }

      setLoading(false);
    };

    checkAdminAccess();
  }, [navigate]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/admin/login");
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F0FA]">
        <p className="text-lg font-semibold text-[#571C7A]">
          Verifying administrator access...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F0FA]">
      <div className="flex min-h-screen flex-col md:flex-row">
        <AdminSidebar onLogout={handleLogout} />

        <main className="min-w-0 flex-1 px-4 py-8 sm:px-6 sm:py-10 md:px-10 md:py-12">
          <div className="mx-auto max-w-7xl">
            <h2 className="text-2xl font-bold text-[#571C7A] sm:text-3xl">
              Administrator Dashboard
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-600 sm:text-base sm:leading-7">
              Welcome to the Shallom Brand store management portal.
            </p>

            <div className="mt-7 grid grid-cols-1 gap-4 sm:mt-8 sm:grid-cols-2 sm:gap-5 xl:mt-10 xl:grid-cols-3">
              <Link
                to="/admin/add-product"
                className="block rounded-xl bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg sm:p-6 lg:p-8"
              >
                <h3 className="text-xl font-semibold text-[#571C7A]">
                  Add Product
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                  Upload new products and photographs.
                </p>
                <p className="mt-5 font-semibold text-[#8B5BA5]">
                  Add a Product →
                </p>
              </Link>

              <Link
                to="/admin/products"
                className="block rounded-xl bg-white p-8 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <h3 className="text-lg font-semibold text-[#571C7A] sm:text-xl">
                  Manage Products
                </h3>
                <p className="mt-2 text-sm leading-6 text-gray-500">
                  View, edit, update stock and delete existing products.
                </p>
                <p className="mt-4 inline-block font-semibold text-[#8B5BA5] transition hover:text-[#571C7A] sm:mt-5">
                  Manage Products →
                </p>
              </Link>

              <Link
                to="/admin/inventory"
                className="block rounded-xl bg-white p-8 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <h3 className="text-xl font-semibold text-[#571C7A]">
                  Inventory
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                  Monitor product quantities, low stock and availability.
                </p>
                <p className="mt-4 inline-block font-semibold text-[#8B5BA5] transition hover:text-[#571C7A] sm:mt-5">
                  View Inventory →
                </p>
              </Link>

              <Link
                to="/admin/orders"
                className="block rounded-xl bg-white p-8 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <h3 className="text-xl font-semibold text-[#571C7A]">
                  Customer Orders
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                  View customer orders, delivery information and order details.
                </p>
                <p className="mt-4 inline-block font-semibold text-[#8B5BA5] transition hover:text-[#571C7A] sm:mt-5">
                  Manage Orders →
                </p>
              </Link>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default AdminDashboard;