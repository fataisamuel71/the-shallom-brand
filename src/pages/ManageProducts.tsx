import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

type Product = {
  id: number;
  name: string;
  category: string;
  description: string;
  color: string | null;
  price: number;
  former_price: number | null;
  image_url: string | null;
  stock_quantity: number;
};

function ManageProducts() {
  const navigate = useNavigate();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);

  // Number of products displayed per page
  const productsPerPage = 10;

  useEffect(() => {
    const checkAccessAndFetchProducts = async () => {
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
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching products:", error);
      } else {
        setProducts(data ?? []);
      }

      setLoading(false);
    };

    checkAccessAndFetchProducts();
  }, [navigate]);

  const handleDeleteProduct = async (product: Product) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${product.name}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingId(product.id);

    try {
      // Delete the product from the database.
      const { error } = await supabase
        .from("products")
        .delete()
        .eq("id", product.id);

      if (error) {
        throw error;
      }

      // Remove its photograph if it belongs to Supabase Storage.
      if (
        product.image_url?.includes(
          "/storage/v1/object/public/product-images/"
        )
      ) {
        const filePath = product.image_url.split(
          "/storage/v1/object/public/product-images/"
        )[1];

        if (filePath) {
          const { error: imageError } = await supabase.storage
            .from("product-images")
            .remove([decodeURIComponent(filePath)]);

          if (imageError) {
            console.error(
              "Could not delete product image:",
              imageError
            );
          }
        }
      }

      setProducts((currentProducts) =>
        currentProducts.filter((item) => item.id !== product.id)
      );

      alert("Product deleted successfully!");

    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Unable to delete product. Please try again."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Calculate pagination values
  const totalProducts = products.length;

  const totalPages = Math.ceil(
    totalProducts / productsPerPage
  );

  const startIndex = (currentPage - 1) * productsPerPage;

  const endIndex = startIndex + productsPerPage;

  // Get products for the current page
  const currentProducts = products.slice(
    startIndex,
    endIndex
  );

  // Pagination navigation
  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Reset to a valid page if products are deleted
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
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-lg font-semibold text-[#571C7A]">
          Loading products...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F0FA]">

      {/* Header */}
      <header className="bg-[#571C7A] px-6 py-5 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between">

          <h1 className="text-2xl font-bold">
            Manage Products
          </h1>

          <Link
            to="/admin"
            className="rounded-lg bg-white px-5 py-2 font-semibold text-[#571C7A]"
          >
            Back to Dashboard
          </Link>

        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-12">

        {/* Page Heading */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <h2 className="text-3xl font-bold text-[#571C7A]">
              All Products
            </h2>

            <p className="mt-2 text-gray-600">
              Total products: {totalProducts}
            </p>
          </div>

          <Link
            to="/admin/add-product"
            className="rounded-lg bg-[#571C7A] px-5 py-3 text-center font-semibold text-white hover:bg-purple-800"
          >
            + Add Product
          </Link>

        </div>

        {/* Products Grid */}
        {currentProducts.length > 0 ? (

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {currentProducts.map((product) => (

              <div
                key={product.id}
                className="overflow-hidden rounded-xl bg-white shadow-sm"
              >

                <img
                  src={product.image_url ?? ""}
                  alt={product.name}
                  className="h-56 w-full object-cover"
                />

                <div className="p-5">

                  <p className="text-sm font-medium text-purple-500">
                    {product.category}
                  </p>

                  <h3 className="mt-2 text-lg font-bold text-[#571C7A]">
                    {product.name}
                  </h3>

                  <p className="mt-2 text-sm text-gray-600">
                    {product.description}
                  </p>

                  {product.color && (
                    <p className="mt-2 text-sm text-gray-600">
                      <span className="font-semibold text-[#571C7A]">
                        Color:
                      </span>{" "}
                      {product.color}
                    </p>
                  )}

                  <div className="mt-4 flex items-center gap-3">
  <p className="font-bold text-[#571C7A]">
    ₦{Number(product.price).toLocaleString("en-NG")}
  </p>

  {product.former_price &&
    product.former_price > product.price && (
      <p className="text-sm text-gray-500 line-through">
        ₦{Number(product.former_price).toLocaleString("en-NG")}
      </p>
    )}
</div>

{product.former_price &&
  product.former_price > product.price && (
    <p className="mt-2 inline-block rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-600">
      {Math.round(
        ((product.former_price - product.price) /
          product.former_price) * 100
      )}% OFF
    </p>
  )}

                  <p className="mt-2 text-sm text-gray-500">
                    Stock: {product.stock_quantity}
                  </p>

                  {/* Edit Product */}
                  <Link
                    to={`/admin/products/${product.id}/edit`}
                    className="mt-5 inline-block rounded-lg bg-[#571C7A] px-5 py-2 font-semibold text-white transition hover:bg-[#713A91]"
                  >
                    Edit Product
                  </Link>

                  {/* Delete Product */}
                  <button
                    type="button"
                    onClick={() => handleDeleteProduct(product)}
                    disabled={deletingId === product.id}
                    className="ml-3 rounded-lg bg-red-600 px-5 py-2 font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
                  >
                    {deletingId === product.id
                      ? "Deleting..."
                      : "Delete Product"}
                  </button>

                </div>

              </div>

            ))}

          </div>

        ) : (

          <div className="rounded-xl bg-white p-10 text-center shadow-sm">

            <h3 className="text-xl font-semibold text-[#571C7A]">
              No products available
            </h3>

            <p className="mt-2 text-gray-600">
              Add your first product to get started.
            </p>

          </div>

        )}

        {/* Pagination */}
        {totalPages > 1 && (

          <div className="mt-12 flex flex-col items-center gap-5">

            {/* Products Information */}
            <p className="text-sm text-gray-600">
              Showing{" "}
              <span className="font-semibold text-[#571C7A]">
                {startIndex + 1}
              </span>
              {" - "}
              <span className="font-semibold text-[#571C7A]">
                {Math.min(endIndex, totalProducts)}
              </span>
              {" of "}
              <span className="font-semibold text-[#571C7A]">
                {totalProducts}
              </span>{" "}
              products
            </p>

            {/* Pagination Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-2">

              {/* Previous Button */}
              <button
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
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="rounded-lg border border-[#571C7A] px-4 py-2 text-sm font-semibold text-[#571C7A] transition hover:bg-[#571C7A] hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-[#571C7A]"
              >
                Next →
              </button>

            </div>

          </div>

        )}

      </main>

    </div>
  );
}

export default ManageProducts;