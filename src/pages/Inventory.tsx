import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "../lib/supabase";

interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  stock_quantity: number;
  image_url: string | null;
}

function Inventory() {
  const navigate = useNavigate();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const [stockFilter, setStockFilter] = useState<
    "all" | "low" | "out"
  >("all");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);

  // Number of products displayed per page
  const productsPerPage = 10;

  useEffect(() => {
    const fetchInventory = async () => {
      const {
        data: { user }
      } = await supabase.auth.getUser();

      if (!user) {
        navigate("/admin/login");
        return;
      }

      const { data: admin, error: adminError } = await supabase
        .from("admin_users")
        .select("role")
        .eq("user_id", user.id)
        .maybeSingle();

      if (adminError || !admin) {
        await supabase.auth.signOut();
        navigate("/admin/login");
        return;
      }

      const { data, error } = await supabase
        .from("products")
        .select("id, name, category, price, stock_quantity, image_url")
        .order("name", { ascending: true });

      if (error) {
        setMessage("Unable to load inventory. Please try again.");
      } else {
        setProducts(data ?? []);
      }

      setLoading(false);
    };

    fetchInventory();
  }, [navigate]);

  // Inventory statistics
  const totalProducts = products.length;

  const lowStockProducts = products.filter(
    (product) =>
      product.stock_quantity > 0 &&
      product.stock_quantity <= 5
  );

  const outOfStockProducts = products.filter(
    (product) => product.stock_quantity <= 0
  ).length;

  const totalStock = products.reduce(
    (total, product) => total + product.stock_quantity,
    0
  );

  // Filter products based on stock status
  const filteredProducts = products.filter((product) => {
    if (stockFilter === "low") {
      return (
        product.stock_quantity > 0 &&
        product.stock_quantity <= 5
      );
    }

    if (stockFilter === "out") {
      return product.stock_quantity <= 0;
    }

    return true;
  });

  // Pagination calculations
  const totalFilteredProducts = filteredProducts.length;

  const totalPages = Math.ceil(
    totalFilteredProducts / productsPerPage
  );

  const startIndex = (currentPage - 1) * productsPerPage;

  const endIndex = startIndex + productsPerPage;

  // Products displayed on the current page
  const currentProducts = filteredProducts.slice(
    startIndex,
    endIndex
  );

  // Navigate between pages
  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Reset pagination when the stock filter changes
  const handleStockFilterChange = (
    filter: "all" | "low" | "out"
  ) => {
    setStockFilter(filter);
    setCurrentPage(1);
  };

  // Ensure current page remains valid
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }

    if (totalPages === 0) {
      setCurrentPage(1);
    }
  }, [currentPage, totalPages]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F0FA]">
        <p className="text-lg font-semibold text-[#571C7A]">
          Loading inventory...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F0FA]">

      {/* Header */}
      <header className="bg-[#571C7A] px-6 py-5 text-white shadow-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between">

          <h1 className="text-2xl font-bold">
            Shallom Brand
          </h1>

          <Link
            to="/admin"
            className="rounded-lg bg-white px-5 py-2 font-semibold text-[#571C7A]"
          >
            Dashboard
          </Link>

        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-12">

        {/* Page Heading */}
        <h2 className="text-3xl font-bold text-[#571C7A]">
          Inventory Management
        </h2>

        <p className="mt-2 text-gray-600">
          Monitor your products and available stock.
        </p>

        {/* Inventory Summary */}
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

          {/* Total Products */}
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">
              Total Products
            </p>

            <h3 className="mt-2 text-3xl font-bold text-[#571C7A]">
              {totalProducts}
            </h3>
          </div>

          {/* Total Stock */}
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">
              Total Stock
            </p>

            <h3 className="mt-2 text-3xl font-bold text-blue-600">
              {totalStock}
            </h3>
          </div>

          {/* Low Stock */}
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">
              Low Stock
            </p>

            <h3 className="mt-2 text-3xl font-bold text-orange-500">
              {lowStockProducts.length}
            </h3>

            <p className="mt-1 text-xs text-gray-400">
              5 units or fewer
            </p>
          </div>

          {/* Out of Stock */}
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">
              Out of Stock
            </p>

            <h3 className="mt-2 text-3xl font-bold text-red-600">
              {outOfStockProducts}
            </h3>
          </div>

        </div>

        {/* Low Stock Alert */}
        {lowStockProducts.length > 0 && (
          <div className="mt-8 rounded-xl border border-orange-200 bg-orange-50 p-6">

            <div className="mb-4 flex items-center gap-3">

              <span className="text-2xl">
                ⚠️
              </span>

              <div>
                <h3 className="text-lg font-bold text-orange-700">
                  Low Stock Alert
                </h3>

                <p className="text-sm text-orange-600">
                  {lowStockProducts.length} product(s) need restocking.
                </p>
              </div>

            </div>

            <div className="space-y-3">

              {lowStockProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between rounded-lg bg-white p-4"
                >

                  <span className="font-medium text-gray-800">
                    {product.name}
                  </span>

                  <span className="font-semibold text-orange-600">
                    {product.stock_quantity} left
                  </span>

                </div>
              ))}

            </div>

          </div>
        )}

        {/* Inventory Table */}
        <div className="mt-10 overflow-hidden rounded-xl bg-white shadow-sm">

          {/* Table Heading */}
          <div className="border-b border-gray-100 p-6">

            <h3 className="text-xl font-bold text-[#571C7A]">
              Product Inventory
            </h3>

          </div>

          {/* Stock Filters */}
          <div className="flex flex-wrap gap-3 border-b border-gray-100 p-6">

            <button
              type="button"
              onClick={() => handleStockFilterChange("all")}
              className={`rounded-lg px-4 py-2 text-sm font-medium ${
                stockFilter === "all"
                  ? "bg-[#571C7A] text-white"
                  : "bg-purple-100 text-[#571C7A]"
              }`}
            >
              All Products
            </button>

            <button
              type="button"
              onClick={() => handleStockFilterChange("low")}
              className={`rounded-lg px-4 py-2 text-sm font-medium ${
                stockFilter === "low"
                  ? "bg-[#571C7A] text-white"
                  : "bg-purple-100 text-[#571C7A]"
              }`}
            >
              Low Stock
            </button>

            <button
              type="button"
              onClick={() => handleStockFilterChange("out")}
              className={`rounded-lg px-4 py-2 text-sm font-medium ${
                stockFilter === "out"
                  ? "bg-[#571C7A] text-white"
                  : "bg-purple-100 text-[#571C7A]"
              }`}
            >
              Out of Stock
            </button>

          </div>

          {/* Error Message */}
          {message && (
            <p className="m-6 rounded-lg bg-red-50 p-4 text-sm text-red-600">
              {message}
            </p>
          )}

          {/* Product Table */}
          {filteredProducts.length === 0 && !message ? (

            <p className="p-8 text-center text-gray-500">
              No products found.
            </p>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full min-w-[750px] text-left">

                <thead className="bg-purple-50 text-sm text-[#571C7A]">

                  <tr>
                    <th className="px-6 py-4">Product</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Price</th>
                    <th className="px-6 py-4">Stock</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Action</th>
                  </tr>

                </thead>

                <tbody>

                  {currentProducts.map((product) => (

                    <tr
                      key={product.id}
                      className="border-b border-gray-100"
                    >

                      {/* Product */}
                      <td className="px-6 py-4">

                        <div className="flex items-center gap-3">

                          {product.image_url && (
                            <img
                              src={product.image_url}
                              alt={product.name}
                              className="h-12 w-12 rounded-lg object-cover"
                            />
                          )}

                          <span className="font-medium text-gray-800">
                            {product.name}
                          </span>

                        </div>

                      </td>

                      {/* Category */}
                      <td className="px-6 py-4 text-gray-600">
                        {product.category}
                      </td>

                      {/* Price */}
                      <td className="px-6 py-4 text-gray-600">
                        ₦{Number(product.price).toLocaleString("en-NG")}
                      </td>

                      {/* Stock */}
                      <td className="px-6 py-4 font-semibold text-gray-700">
                        {product.stock_quantity}
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">

                        {product.stock_quantity <= 0 ? (

                          <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-600">
                            Out of Stock
                          </span>

                        ) : product.stock_quantity <= 5 ? (

                          <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-600">
                            Low Stock
                          </span>

                        ) : (

                          <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-600">
                            In Stock
                          </span>

                        )}

                      </td>

                      {/* Action */}
                      <td className="px-6 py-4">

                        <Link
                          to={`/admin/products/${product.id}/edit`}
                          className="font-semibold text-[#8B5BA5] hover:text-[#571C7A]"
                        >
                          Update →
                        </Link>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

          {/* Pagination */}
          {totalFilteredProducts > 0 && (

            <div className="border-t border-gray-100 px-6 py-5">

              <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">

                {/* Products Information */}
                <p className="text-sm text-gray-600">

                  Showing{" "}

                  <span className="font-semibold text-[#571C7A]">
                    {startIndex + 1}
                  </span>

                  {" - "}

                  <span className="font-semibold text-[#571C7A]">
                    {Math.min(endIndex, totalFilteredProducts)}
                  </span>

                  {" of "}

                  <span className="font-semibold text-[#571C7A]">
                    {totalFilteredProducts}
                  </span>

                  {" products"}

                </p>

                {/* Pagination Controls */}
                {totalPages > 1 && (

                  <div className="flex flex-wrap items-center justify-center gap-2">

                    {/* Previous Button */}
                    <button
                      type="button"
                      onClick={() => goToPage(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="rounded-lg border border-[#571C7A] px-4 py-2 text-sm font-semibold text-[#571C7A] transition hover:bg-[#571C7A] hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-[#571C7A]"
                    >
                      ← Previous
                    </button>

                    {/* Page Numbers */}
                    {Array.from(
                      { length: totalPages },
                      (_, index) => index + 1
                    ).map((page) => (

                      <button
                        key={page}
                        type="button"
                        onClick={() => goToPage(page)}
                        className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                          currentPage === page
                            ? "bg-[#571C7A] text-white"
                            : "border border-[#571C7A] text-[#571C7A] hover:bg-[#571C7A] hover:text-white"
                        }`}
                      >
                        {page}
                      </button>

                    ))}

                    {/* Next Button */}
                    <button
                      type="button"
                      onClick={() => goToPage(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="rounded-lg border border-[#571C7A] px-4 py-2 text-sm font-semibold text-[#571C7A] transition hover:bg-[#571C7A] hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-[#571C7A]"
                    >
                      Next →
                    </button>

                  </div>

                )}

              </div>

            </div>

          )}

        </div>

      </main>

    </div>
  );
}

export default Inventory;