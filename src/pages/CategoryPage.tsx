import { useParams, Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

type Product = {
  id: number;
  name: string;
  category: string;
  price: number;
  former_price: number | null;
  image: string;
  description: string;
  color: string | null;
};

function CategoryPage() {
    const { categoryName } = useParams();
    const { addToCart, setNotification, cartItems } = useCart();
    const [addedProductId, setAddedProductId] = useState<number | null>(null);
const [products, setProducts] = useState<Product[]>([]);
const [loadingProducts, setLoadingProducts] = useState(true);
const [errorMessage, setErrorMessage] = useState("");
const [selectedImage, setSelectedImage] = useState<string | null>(null);

useEffect(() => {
  const fetchProducts = async () => {
    const { data, error } = await supabase
      .from("products")
      .select("id, name, category, price, former_price, description, image_url, color")
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (error) {
  console.error("Error fetching products:", error);
  setErrorMessage("Unable to load products. Please try again later.");
} else {
  setErrorMessage("");
      const formattedProducts: Product[] = (data ?? []).map((product) => ({
  id: product.id,
  name: product.name,
  category: product.category,
  price: Number(product.price),
  former_price: product.former_price
  ? Number(product.former_price)
  : null,
  description: product.description,
  image: product.image_url ?? "",
  color: product.color ?? null,
}));

      setProducts(formattedProducts);
    }

    setLoadingProducts(false);
  };

  fetchProducts();
}, []);

const formattedCategory = categoryName?.replace(/-/g, " ");

const categoryDescriptions: Record<string, string> = {
  bedsheets: "Discover beautiful bedsheets designed to bring comfort and elegance to your bedroom.",

  duvets: "Explore luxurious duvets designed to provide warmth, softness and a restful night's sleep.",

  "throw pillows": "Discover stylish throw pillows that add comfort, colour and personality to your living space.",

  curtains: "Explore elegant curtains designed to enhance your windows and transform your interiors.",

  "window blinds": "Discover modern window blinds that combine style, privacy and light control.",

  pillows: "Explore beautiful pillows designed to complement your bedding and provide everyday comfort."
};

const description = formattedCategory
  ? categoryDescriptions[formattedCategory.toLowerCase()]
  : "";

const categoryProducts = products.filter(
  (product) =>
    product.category.toLowerCase() === formattedCategory?.toLowerCase()
);

// Track category views in Google Analytics
useEffect(() => {
  if (!formattedCategory || loadingProducts) return;

  if (typeof window.gtag === "function") {
    window.gtag("event", "view_category", {
      category_name: formattedCategory,
      products_available: categoryProducts.length,
      page_path: window.location.pathname,
    });
  }
}, [formattedCategory, loadingProducts, categoryProducts.length]);

// Track products displayed in a category
useEffect(() => {
  if (loadingProducts || errorMessage || categoryProducts.length === 0) return;

  if (typeof window.gtag === "function") {
    window.gtag("event", "view_item_list", {
      item_list_name: formattedCategory,
      items: categoryProducts.map((product, index) => ({
        item_id: String(product.id),
        item_name: product.name,
        item_category: product.category,
        price: product.price,
        index: index + 1,
      })),
    });
  }
}, [loadingProducts, errorMessage, formattedCategory, categoryProducts]);

 return (
  <div className="min-h-screen bg-white px-4 py-8 sm:px-6 sm:py-10 md:px-16 md:py-12">

    <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
  <Link
    to="/"
    className="text-sm font-medium text-[#571C7A] transition hover:text-purple-900"
  >
    ← Back to Home
  </Link>

  <Link
    to="/cart"
    className="relative flex items-center gap-2 rounded-full bg-[#F5F0FA] px-4 py-3 text-[#571C7A] transition hover:bg-[#E6E6FA]"
    aria-label="View shopping cart"
  >
    <span className="text-2xl">🛒</span>

    <span className="text-sm font-semibold">Cart</span>

    {cartItems.length > 0 && (
      <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-xs font-bold text-white">
        {cartItems.reduce((total, item) => total + item.quantity, 0)}
      </span>
    )}
  </Link>
</div>

    <div className="mb-10">
  <h1 className="mb-3 text-2xl font-bold capitalize text-[#571C7A] sm:text-3xl md:text-4xl">
    {formattedCategory}
  </h1>

  <p className="mb-4 max-w-2xl text-sm leading-6 text-gray-600 sm:text-base sm:leading-7">
    {description}
  </p>

  <p className="text-sm font-semibold text-purple-600">
    {categoryProducts.length} Products Available
  </p>
</div>

    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-8">
      {loadingProducts ? (
  <p className="col-span-full py-12 text-center text-gray-500">
    Loading products...
  </p>
) : errorMessage ? (
  <p className="col-span-full py-12 text-center text-red-500">
    {errorMessage}
  </p>
) : categoryProducts.length === 0 ? (
  <p className="col-span-full py-12 text-center text-gray-500">
    No products available in this category yet.
  </p>
) : categoryProducts.map((product) => (
        <div
          key={product.id}
          className="group overflow-hidden rounded-xl border border-purple-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl">
<div className="h-56 overflow-hidden sm:h-64">
  <div className="relative">
  <img
  src={product.image}
  alt={product.name}
  onClick={() => {
    setSelectedImage(product.image);

    if (typeof window.gtag === "function") {
      window.gtag("event", "view_product_image", {
        item_id: String(product.id),
        item_name: product.name,
        item_category: product.category,
        page_path: window.location.pathname,
      });
    }
  }}
  className="h-56 w-full cursor-zoom-in object-cover sm:h-64"
/>
  
  {product.former_price && product.former_price > product.price && (
    <span className="absolute right-3 top-3 rounded-full bg-red-600 px-3 py-1 text-sm font-bold text-white">
      {Math.round(
        ((product.former_price - product.price) / product.former_price) * 100
      )}% off
    </span>
  )}
</div>
</div>
            
            

          <div className="p-4 sm:p-5">
            <p className="mb-2 text-sm text-purple-500">
              {product.category}
            </p>

            <h2 className="mb-2 min-h-14 text-lg font-semibold leading-6 text-[#571C7A]">
              {product.name}
            </h2>

            <p className="mb-4 min-h-16 text-[15px] font-medium leading-6 text-gray-700">
  {product.description}
</p>

            {product.color && (
  <p className="mt-2 text-[15px] font-medium leading-6 text-gray-700">
    <span className="font-bold text-[#571C7A]">
      Color:
    </span>{" "}
    <span className="font-semibold text-gray-800">
      {product.color}
    </span>
  </p>
)}

            <div className="mt-3 flex items-center gap-3">
  <p className="font-semibold text-[#571C7A]">
    ₦{product.price.toLocaleString("en-NG")}
  </p>

  {product.former_price && product.former_price > product.price && (
    <p className="text-sm text-gray-500 line-through">
      ₦{product.former_price.toLocaleString("en-NG")}
    </p>
  )}
</div>
<button
  type="button"
  onClick={() => {
  addToCart(product);

  if (typeof window.gtag === "function") {
    window.gtag("event", "add_to_cart", {
      currency: "NGN",
      value: product.price,
      items: [
        {
          item_id: String(product.id),
          item_name: product.name,
          item_category: product.category,
          price: product.price,
          quantity: 1,
        },
      ],
    });
  }

  setNotification(`${product.name} has been added to your cart!`);
  setAddedProductId(product.id);

  setTimeout(() => {
    setAddedProductId(null);
  }, 500);
}}
  className={`mt-4 w-full cursor-pointer rounded-lg border-2 px-5 py-3 text-sm font-semibold transition active:scale-95 ${
    addedProductId === product.id
      ? "border-green-600 bg-green-600 text-white"
      : "border-[#571C7A] text-[#571C7A] hover:bg-purple-50"
  }`}
>
  {addedProductId === product.id ? "Added to Cart ✓" : "Add to Cart"}
</button>

<Link
  to="/cart"
  className="mt-3 block text-center font-semibold text-[#571C7A] underline"
>
  View Shopping Cart
</Link>       
            <a
  onClick={() => {
    if (typeof window.gtag === "function") {
      window.gtag("event", "whatsapp_order", {
        currency: "NGN",
        value: product.price,
        method: "whatsapp",
        items: [
          {
            item_id: String(product.id),
            item_name: product.name,
            item_category: product.category,
            price: product.price,
            quantity: 1,
          },
        ],
        page_path: window.location.pathname,
      });
    }
  }}
  href={`https://wa.me/2349134925702?text=${encodeURIComponent(
    `Hello The Shallom Brand,

I would like to place an order for the following product:

Product: ${product.name}
Description: ${product.description}
Category: ${product.category}
Color: ${product.color || "Not specified"}
Quantity: 1
Unit Price: ₦${product.price.toLocaleString("en-NG")}
Total Amount: ₦${product.price.toLocaleString("en-NG")}

Please confirm availability and provide the next steps for payment and delivery.

Thank you.`
  )}`}
  target="_blank"
  rel="noopener noreferrer"
  className="mt-4 block rounded-lg bg-[#571C7A] px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-purple-800"
>
  Order on WhatsApp
</a>
          </div>
        </div>
      ))}
        </div>

    {/* Product Image Preview */}
    {selectedImage && (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        onClick={() => setSelectedImage(null)}
      >
        <button
          type="button"
          onClick={() => setSelectedImage(null)}
          className="absolute right-5 top-5 z-50 flex h-10 w-10 items-center justify-center rounded-full bg-white text-2xl font-bold text-[#571C7A] shadow-lg transition hover:bg-purple-100"
          aria-label="Close image preview"
        >
          &times;
        </button>

        <img
          src={selectedImage}
          alt="Full product preview"
          onClick={(event) => event.stopPropagation()}
          className="max-h-[90vh] max-w-full rounded-lg object-contain shadow-2xl"
        />
      </div>
    )}

  </div>
);
}

export default CategoryPage;