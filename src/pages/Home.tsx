import { Link, useNavigate } from "react-router-dom";

import {
  Mail,
  Phone,
  ArrowUpRight,
  ShoppingCart,
  Search,
  X,
  Menu
} from "lucide-react";

import {
  FaInstagram,
  FaFacebook,
  FaTiktok,
  FaWhatsapp
} from "react-icons/fa6";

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
  is_featured: boolean;
};

function Home() {
 const { cartItems, addToCart, setNotification } = useCart();
const navigate = useNavigate();

const [trackingToken, setTrackingToken] = useState("");
const [trackingError, setTrackingError] = useState("");

const cartCount = cartItems.reduce(
  (total, item) => total + item.quantity,
  0
);

const [addedProductId, setAddedProductId] = useState<number | null>(null);
const [searchQuery, setSearchQuery] = useState("");
const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
const [products, setProducts] = useState<Product[]>([]);
const [loadingProducts, setLoadingProducts] = useState(true);
const [selectedImage, setSelectedImage] = useState<string | null>(null);

useEffect(() => {
  const fetchProducts = async () => {
    const { data, error } = await supabase
      .from("products")
      .select("id, name, category, price, former_price, description, color, image_url, is_featured")
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching products:", error);
    } else {
      const formattedProducts: Product[] = (data ?? []).map((product) => ({
        id: product.id,
        name: product.name,
        category: product.category,
        price: Number(product.price),
        former_price: product.former_price === null
  ? null
  : Number(product.former_price),
        description: product.description,
         color: product.color,
        image: product.image_url ?? "",
         is_featured: product.is_featured,
      }));

      setProducts(formattedProducts);
    }

    setLoadingProducts(false);
  };

  fetchProducts();
}, []);

    const featuredProducts = products.filter(
  (product) => product.is_featured
);

const filteredProducts = products.filter((product) =>
  `${product.name} ${product.category} ${product.description}`
    .toLowerCase()
    .includes(searchQuery.toLowerCase().trim())
);

const displayedProducts = searchQuery.trim()
  ? filteredProducts
  : featuredProducts;

const handleTrackOrder = (event: React.FormEvent<HTMLFormElement>) => {
  event.preventDefault();

  const token = trackingToken.trim();

  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!uuidRegex.test(token)) {
    setTrackingError("Please enter a valid tracking token.");
    return;
  }

  setTrackingError("");
  navigate(`/track/${token}`);
};
  return (
    <div className="min-h-screen bg-white text-[#571C7A]">

      {/* Announcement Bar */}
      <div className="bg-[#571C7A] px-4 py-3 text-center text-sm text-white">
        Welcome to The Shallom Brand — Your Home of Beautiful Interiors.
      </div>

{/* Responsive Header */}
<header className="sticky top-0 z-50 border-b border-[#E6E6FA] bg-white/95 shadow-md backdrop-blur-md">

  <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 md:px-12 md:py-4">

    {/* Logo */}
    <a
      href="#"
      className="group flex shrink-0 flex-col leading-none"
      aria-label="The Shallom Brand homepage"
      onClick={() => setIsMobileMenuOpen(false)}
    >
      <h1
        className="text-3xl text-[#571C7A] transition duration-300 group-hover:text-[#8B5BA5] sm:text-4xl md:text-5xl"
        style={{ fontFamily: "'Great Vibes', cursive" }}
      >
        The Shallom
      </h1>

      <span className="mt-1 text-center text-[8px] font-semibold uppercase tracking-[0.55em] text-[#8B5BA5] sm:text-[9px]">
        BRAND
      </span>
    </a>

    {/* Desktop Navigation */}
    <nav className="hidden items-center gap-8 text-sm font-semibold md:flex">

      <a href="#" className="text-[#571C7A] transition hover:text-[#C8A2C8]">
        Home
      </a>

      <a href="#categories" className="text-[#8B5BA5] transition hover:text-[#571C7A]">
        Categories
      </a>

      <a href="#about" className="text-[#571C7A] transition hover:text-[#C8A2C8]">
        About Us
      </a>

      <a href="#contact" className="text-[#8B5BA5] transition hover:text-[#571C7A]">
        Contact
      </a>

    </nav>

    {/* Header Actions */}
    <div className="flex items-center gap-2 sm:gap-3">

      {/* Shopping Cart */}
      <Link
        to="/cart"
        aria-label={`Shopping cart with ${cartCount} items`}
        className="relative inline-flex items-center justify-center gap-2 rounded-full border border-[#E6E6FA] p-2.5 text-sm font-semibold text-[#571C7A] transition hover:bg-purple-50 sm:px-3 sm:py-3"
      >
        <ShoppingCart size={20} />

        <span className="hidden sm:inline">
          Cart
        </span>

        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#571C7A] px-1 text-xs font-bold text-white">
          {cartCount}
        </span>
      </Link>

      {/* Shop Now - Desktop */}
      <a
        href="#products"
        className="hidden rounded-full bg-[#571C7A] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-purple-800 sm:inline-flex"
      >
        Shop Now
      </a>

      {/* Mobile Menu Button */}
      <button
        type="button"
        onClick={() => setIsMobileMenuOpen((previous) => !previous)}
        aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={isMobileMenuOpen}
        aria-controls="mobile-navigation"
        className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E6E6FA] text-[#571C7A] transition hover:bg-purple-50 md:hidden"
      >
        {isMobileMenuOpen ? (
          <X size={23} />
        ) : (
          <Menu size={23} />
        )}
      </button>

    </div>

  </div>

  {/* Mobile Navigation */}
  {isMobileMenuOpen && (
    <nav
      id="mobile-navigation"
      className="border-t border-[#E6E6FA] bg-white px-5 py-5 shadow-lg md:hidden"
    >

      <div className="mx-auto flex max-w-7xl flex-col gap-1">

        <a
          href="#"
          onClick={() => setIsMobileMenuOpen(false)}
          className="rounded-lg px-4 py-3 font-semibold text-[#571C7A] transition hover:bg-purple-50"
        >
          Home
        </a>

        <a
          href="#categories"
          onClick={() => setIsMobileMenuOpen(false)}
          className="rounded-lg px-4 py-3 font-semibold text-[#571C7A] transition hover:bg-purple-50"
        >
          Categories
        </a>

        <a
          href="#about"
          onClick={() => setIsMobileMenuOpen(false)}
          className="rounded-lg px-4 py-3 font-semibold text-[#571C7A] transition hover:bg-purple-50"
        >
          About Us
        </a>

        <a
          href="#contact"
          onClick={() => setIsMobileMenuOpen(false)}
          className="rounded-lg px-4 py-3 font-semibold text-[#571C7A] transition hover:bg-purple-50"
        >
          Contact
        </a>

        <a
          href="#products"
          onClick={() => setIsMobileMenuOpen(false)}
          className="mt-3 flex items-center justify-center rounded-full bg-[#571C7A] px-6 py-3 font-semibold text-white shadow-md transition hover:bg-[#71349A]"
        >
          Shop Now
        </a>

      </div>

    </nav>
  )}

</header>

      {/* Hero Section */}
     <section className="relative flex min-h-[480px] items-center bg-cover bg-center px-4 py-16 sm:min-h-[540px] sm:px-6 sm:py-20 md:min-h-[650px] md:px-16"  style={{     backgroundImage: "url('/products/shallom-hero.png')",   }} >   {/* Dark overlay */}   <div className="absolute inset-0 bg-black/45"></div>
&#x20; <div className="relative z-10 mx-auto w-full max-w-6xl text-white">
<p className="mb-4 font-semibold uppercase tracking-[0.2em] text-purple-200">
  Welcome to The Shallom Brand
</p>

<h2 className="max-w-3xl text-3xl font-bold leading-tight sm:text-4xl md:text-6xl lg:text-7xl">
  Transform Your Space With Style.
</h2>

<p className="mt-5 max-w-xl text-sm leading-6 text-white/90 sm:mt-6 sm:text-base sm:leading-7 md:text-lg">
  Discover beautiful bedding, elegant curtains and carefully
  selected interior pieces that bring comfort, elegance and
  beauty into your home.
</p>

<a
  href="#categories"
  className="mt-8 inline-block rounded-lg bg-[#571C7A] px-8 py-4 font-semibold text-white transition hover:bg-[#71349A]"
>
  Explore Our Collection
</a>


&#x20; </div>
</section>

            {/* Track My Order Section */}
<section className="bg-[#F5F0FA] py-12 px-4">
  <div className="max-w-3xl mx-auto text-center">
    <h2 className="text-2xl md:text-3xl font-bold text-[#571C7A] mb-3">
      Track Your Order
    </h2>

    <p className="text-gray-600 mb-6">
      Already placed an order? Enter your tracking token to check its status.
    </p>

    <form
      onSubmit={handleTrackOrder}
      className="flex flex-col sm:flex-row gap-3 max-w-xl mx-auto"
    >
      <input
        type="text"
        value={trackingToken}
        onChange={(e) => {
          setTrackingToken(e.target.value);
          setTrackingError("");
        }}
        placeholder="Enter your order tracking token"
        aria-label="Order tracking token"
        autoComplete="off"
        className="flex-1 border border-[#C8A2C8] rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-[#8B5BA5]"
      />

      <button
        type="submit"
        className="bg-[#571C7A] hover:bg-[#71349A] text-white font-semibold px-7 py-3 rounded-lg transition"
      >
        Track Order
      </button>
    </form>

    {trackingError && (
      <p className="text-red-600 text-sm mt-3" role="alert">
        {trackingError}
      </p>
    )}
  </div>
</section>

            {/* Categories */}
      <section id="categories" className="bg-white px-4 py-14 sm:px-6 sm:py-20 md:px-16 md:py-24">
        <div className="mx-auto max-w-7xl">

          <div className="mb-16 text-center">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.35em] text-[#8B5BA5]">
              Explore Our Collections
            </p>
<h2 className="font-serif text-3xl font-bold text-[#571C7A] sm:text-4xl md:text-5xl">
  Shop By Category
</h2>

<p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-gray-500 sm:mt-5 sm:text-base sm:leading-7">
  Discover thoughtfully selected pieces designed to bring
  elegance, comfort and beauty into every corner of your home.
</p>

            <div className="mx-auto mt-6 h-1 w-20 rounded-full bg-[#C8A2C8]"></div>
          </div>

         <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-8">

            {/* Bedsheets */}
            <Link to="/category/bedsheets" className="group overflow-hidden rounded-2xl border border-[#E6E6FA] bg-white shadow-sm transition duration-500 hover:-translate-y-2 hover:shadow-xl">
              <div className="overflow-hidden">
                <img
                  src="/products/bedsheets.jpg"
                  alt="Luxury bedsheets"
                  className="h-48 w-full object-cover transition duration-700 group-hover:scale-110 sm:h-52"
                />
              </div>
              <div className="p-5 text-center">
                <h3 className="font-serif text-xl font-semibold text-[#571C7A]">
                  Bedsheets
                </h3>
                <p className="mt-2 text-xs text-gray-500">
                  Comfort Meets Elegance
                </p>
              </div>
            </Link>

            {/* Duvets */}
            <Link to="/category/duvets" className="group overflow-hidden rounded-2xl border border-[#E6E6FA] bg-white shadow-sm transition duration-500 hover:-translate-y-2 hover:shadow-xl">
              <div className="overflow-hidden">
                <img
                  src="/products/duvets.jpg"
                  alt="Premium luxury duvets"
                 className="h-48 w-full object-cover transition duration-700 group-hover:scale-110 sm:h-52"
                />
              </div>
              <div className="p-5 text-center">
                <h3 className="font-serif text-xl font-semibold text-[#571C7A]">
                  Duvets
                </h3>
                <p className="mt-2 text-xs text-gray-500">
                  Luxury For Your Bedroom
                </p>
              </div>
            </Link>

            {/* Throw Pillows */}
<Link to="/category/throw-pillows" className="group overflow-hidden rounded-2xl border border-[#E6E6FA] bg-white shadow-sm transition duration-500 hover:-translate-y-2 hover:shadow-xl">
  <div className="overflow-hidden">
    <img
      src="/products/throwpillow.jpg"
      alt="Beautiful decorative throw pillows"
      className="h-48 w-full object-cover transition duration-700 group-hover:scale-110 sm:h-52"
    />
  </div>

  <div className="p-5 text-center">
    <h3 className="font-serif text-xl font-semibold text-[#571C7A]">
      Throw Pillows
    </h3>

    <p className="mt-2 text-xs text-gray-500">
      The Perfect Finishing Touch
    </p>
  </div>
</Link>

           {/* Pillows */}
<Link to="/category/pillows" className="group overflow-hidden rounded-2xl border border-[#E6E6FA] bg-white shadow-sm transition duration-500 hover:-translate-y-2 hover:shadow-xl">
  <div className="overflow-hidden">
    <img
      src="/products/pillow.jpg"
      alt="Beautiful bedroom pillows"
      className="h-48 w-full object-cover transition duration-700 group-hover:scale-110 sm:h-52"
    />
  </div>

  <div className="p-5 text-center">
    <h3 className="font-serif text-xl font-semibold text-[#571C7A]">
      Pillows
    </h3>

    <p className="mt-2 text-xs text-gray-500">
      Comfort and Everyday Luxury
    </p>
  </div>
</Link>

            {/* Curtains */}
            <Link to="/category/curtains"className="group overflow-hidden rounded-2xl border border-[#E6E6FA] bg-white shadow-sm transition duration-500 hover:-translate-y-2 hover:shadow-xl">
              <div className="overflow-hidden">
                <img
                  src="/products/curtains.jpg"
                  alt="Elegant luxury curtains"
                  className="h-48 w-full object-cover transition duration-700 group-hover:scale-110 sm:h-52"
                />
              </div>
              <div className="p-5 text-center">
                <h3 className="font-serif text-xl font-semibold text-[#571C7A]">
                  Curtains
                </h3>
                <p className="mt-2 text-xs text-gray-500">
                  Frame Your Beautiful Space
                </p>
              </div>
            </Link>

            {/* Window Blinds */}
            <Link to="/category/window-blinds" className="group overflow-hidden rounded-2xl border border-[#E6E6FA] bg-white shadow-sm transition duration-500 hover:-translate-y-2 hover:shadow-xl">
              <div className="overflow-hidden">
                <img
                  src="/products/window-blinds.jpg"
                  alt="Modern luxury window blinds"
                  className="h-48 w-full object-cover transition duration-700 group-hover:scale-110 sm:h-52"
                />
              </div>
              <div className="p-5 text-center">
                <h3 className="font-serif text-xl font-semibold text-[#571C7A]">
                  Window Blinds
                </h3>
                <p className="mt-2 text-xs text-gray-500">
                  Modern Window Styling
                </p>
              </div>
            </Link>

          </div>
        </div>
      </section>
      
         {/* Featured Products Section */}
        <section
  id="products"
  className="bg-white px-4 py-14 sm:px-6 sm:py-16 md:px-16 md:py-20"
>
        <div className="mx-auto max-w-6xl">

          <div className="mb-12 text-center">
            <p className="mb-3 font-semibold uppercase tracking-widest text-[#C8A2C8]">
              Our Collection
            </p>

            <h2 className="text-2xl font-bold sm:text-3xl md:text-4xl">
  Featured Products
</h2>

            <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-gray-600 sm:text-base sm:leading-7">
  Discover beautiful products selected to make your home special.
</p>

            {/* Product Search Bar */}
<div className="mx-auto mt-8 max-w-xl">
  <div className="flex items-center gap-3 rounded-full border-2 border-[#E6E6FA] bg-white px-5 py-4 shadow-sm transition focus-within:border-[#8B5BA5]">
    <Search size={22} className="text-[#8B5BA5]" />

    <input
      type="text"
      value={searchQuery}
      onChange={(e) => setSearchQuery(e.target.value)}
      placeholder="Search for bedsheets, duvets, curtains..."
      className="w-full bg-transparent text-sm text-[#571C7A] outline-none placeholder:text-gray-400"
    />

    {searchQuery && (
  <button
    type="button"
    onClick={() => setSearchQuery("")}
    aria-label="Clear search"
    className="text-gray-400 transition hover:text-[#571C7A]"
  >
    <X size={20} />
  </button>
)}

  </div>
</div>

          </div>
          </div>
{loadingProducts ? (
  <p className="col-span-full py-12 text-center text-lg text-gray-500">
    Loading products...
  </p>
) : displayedProducts.length === 0 ? (
  <p className="col-span-full py-12 text-center text-lg text-gray-500">
    No products found. Please try another search.
  </p>
) : (
  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-8">
    {displayedProducts.map((product) => (
    <div
      key={product.id}
      className="overflow-hidden rounded-2xl border border-[#E6E6FA] shadow-sm transition hover:-translate-y-2 hover:shadow-lg"
    >
      {/* Product Image */}
    {/* Product Image */}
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

      {/* Product Information */}
      <div className="p-4 sm:p-6">
        <p className="text-sm text-[#C8A2C8]">
          {product.category}
        </p>

        <h3 className="mt-2 text-xl font-bold">
          {product.name}
        </h3>

        <p className="mt-2 text-[15px] font-medium leading-6 text-gray-700">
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
    ₦{product.price.toLocaleString()}
  </p>

  {product.former_price && product.former_price > product.price && (
    <p className="text-sm text-gray-500 line-through">
      ₦{product.former_price.toLocaleString()}
    </p>
  )}
</div>

        <Link
  to={`/category/${product.category.toLowerCase().replace(/\s+/g, "-")}`}
  className="mt-4 inline-block rounded-lg bg-[#571C7A] px-5 py-2 text-sm font-semibold text-white transition hover:bg-purple-800"
>
  Explore Collection
</Link>

       {/* Add to Cart Button */}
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
  className={`mt-5 w-full rounded-lg py-3 font-semibold transition active:scale-95 ${
    addedProductId === product.id
      ? "bg-green-600 text-white"
      : "bg-[#571C7A] text-white hover:bg-[#71349A]"
  }`}
>
  {addedProductId === product.id ? "Added to Cart ✓" : "Add to Cart"}
</button>

{/* Order via WhatsApp Button */}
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
  className="mt-3 flex w-full items-center justify-center rounded-lg border-2 border-green-600 py-3 font-semibold text-green-700 transition hover:bg-green-50"
>
  Order via WhatsApp
</a>
      </div>
    </div>
  ))}
</div>)}

      </section>
      
            {/* About Us Section */}
    <section
  id="about"
  className="bg-[#FAF8FF] px-4 py-14 sm:px-6 sm:py-20 md:px-16 md:py-24"
>
       <h2 className="mb-10 text-center font-serif text-3xl font-bold text-[#571C7A] sm:text-4xl">
  Our Story
</h2>

<div className="mx-auto grid max-w-7xl items-center gap-10 md:grid-cols-2 md:gap-14">
  {/* About Image */}
          <div className="relative">
            <div className="overflow-hidden rounded-3xl shadow-xl">
              <img
                src="/products/shallom-about.jpg"
                alt="Beautiful and cozy luxury bedroom interior"
                className="h-[300px] w-full object-cover sm:h-[380px] md:h-[520px]"
              />
            </div>

<div className="absolute -bottom-5 right-2 z-10 h-28 w-28 overflow-hidden rounded-2xl border-4 border-white shadow-xl sm:-bottom-6 sm:right-0 sm:h-36 sm:w-36 md:-right-6 md:h-44 md:w-44">
<img
    src="/products/shallom-about2.jpg"
    alt="Beautiful and cozy luxury bedroom interior"
    className="h-full w-full rounded-3xl object-cover"
  />
</div>
          </div>

          {/* About Content */}
          <div className="relative z-10">
            <h2 className="font-serif text-3xl font-bold leading-tight text-[#571C7A] sm:text-4xl md:text-5xl">
  Making Every Space Feel Like Home.
</h2>

            <div className="mt-6 h-1 w-20 rounded-full bg-[#C8A2C8]"></div>

            <p className="mt-6 text-sm leading-7 text-gray-600 sm:mt-7 sm:text-base sm:leading-8">
              At Shallom Brand, we believe that a beautiful home begins
              with comfort, thoughtful details and a touch of elegance.
              Your home should be a place where you feel relaxed,
              inspired and truly at peace.
            </p>

            <p className="mt-5 text-sm leading-7 text-gray-600 sm:text-base sm:leading-8">
              We are passionate about bringing you carefully selected
              bedding, elegant curtains, stylish window blinds and
              beautiful interior essentials that transform ordinary
              spaces into something special.
            </p>

            <p className="mt-5 text-sm leading-7 text-gray-600 sm:text-base sm:leading-8">
              Our commitment is to help you create a home that reflects
              your taste, expresses your personality and welcomes you
              with warmth every day.
            </p>

            <a
              href="#products"
          className="mt-8 inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-[#571C7A] px-6 py-3 text-sm font-semibold text-white shadow-md transition duration-300 hover:-translate-y-1 hover:bg-[#71349A] sm:w-auto sm:px-8 sm:py-4 sm:text-base"
            >
              Discover Our Collection
            </a>

          </div>
        </div>
      </section>
        {/* Contact Section */}
      <section
  id="contact"
  className="w-full bg-[#F8F5FC] px-4 py-12 sm:px-6 sm:py-16 md:px-10 md:py-20"
>
        <div className="mx-auto w-full max-w-7xl">

          {/* Contact Information Card */}
          <div className="w-full rounded-2xl bg-gradient-to-r from-[#571C7A] to-[#71349A] px-6 py-8 text-white shadow-lg md:px-12">

            {/* Heading */}
            <div className="mb-8 text-center">
              <h2 className="text-2xl font-bold sm:text-3xl md:text-4xl">
  Get In Touch
</h2>

              <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-white/85 sm:mt-2 sm:text-base sm:leading-7">
  We'd love to hear from you. Let's make your home beautiful!
</p>
            </div>

            {/* Three Column Layout */}
           <div className="grid grid-cols-1 gap-10 sm:gap-12 md:grid-cols-3 md:gap-10">

              {/* Column 1: Contact Information */}
              <div className="flex flex-col items-center text-center md:items-start md:text-left">

                <h3 className="mb-5 border-b border-white/30 pb-2 text-lg font-semibold">
                  Contact Information
                </h3>

                <div className="flex flex-col gap-6 text-sm sm:gap-5">

                  <a
                    href="tel:+2349013853128"
                    className="flex items-center gap-3 transition hover:text-[#E6E6FA]"
                  >
                    <Phone size={19} className="shrink-0" />
                    <span>+234 901 385 3128</span>
                  </a>

                  <a
                    href="tel:+2349134925702"
                    className="flex items-center gap-3 transition hover:text-[#E6E6FA]"
                  >
                    <Phone size={19} className="shrink-0" />
                    <span>+234 913 492 5702</span>
                  </a>

                  <a
                    href="mailto:shallomyanmife@gmail.com"
                    className="flex items-center gap-3 transition hover:text-[#E6E6FA]"
                  >
                    <Mail size={19} className="shrink-0" />
                    <span className="break-all">
                      shallomyanmife@gmail.com
                    </span>
                  </a>

                </div>
              </div>

              {/* Column 2: Social Media */}
              <div className="flex flex-col items-center text-center">

                <h3 className="mb-5 border-b border-white/30 pb-2 text-lg font-semibold">
                  Follow Us
                </h3>

                <p className="mb-5 text-sm text-white/85">
                  Stay connected with Shallom Brand on social media.
                </p>

                <div className="flex items-center justify-center gap-8 text-2xl sm:gap-7">
                  <a
                    href="https://www.instagram.com/shallombeddings_n_interiors?mdxt=MXBuY2hoZ2puMDVjbw=="
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="transition hover:scale-125 hover:text-[#E6E6FA]"
                  >
                    <FaInstagram />
                  </a>

                  <a
                    href="https://www.facebook.com/share/1KEKsfzuSo/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                    className="transition hover:scale-125 hover:text-[#E6E6FA]"
                  >
                    <FaFacebook />
                  </a>

                  <a
                    href="https://vm.tiktok.com/ZS9fvVPVGq7te-mLTVa/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="TikTok"
                    className="transition hover:scale-125 hover:text-[#E6E6FA]"
                  >
                    <FaTiktok />
                  </a>

                  <a
                    href="https://wa.me/2349134925702"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="WhatsApp"
                    className="transition hover:scale-125 hover:text-[#E6E6FA]"
                  >
                    <FaWhatsapp />
                  </a>

                </div>
              </div>

              {/* Column 3: WhatsApp */}
              <div className="flex flex-col items-center justify-center text-center">

                <h3 className="mb-4 text-lg font-semibold">
                  Need Assistance?
                </h3>

                <p className="mb-6 text-sm leading-6 text-white/85">
                  Have questions or want to place an order? Contact us
                  directly on WhatsApp. We're happy to help.
                </p>

                <a
                  href="https://wa.me/2349134925702"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#571C7A] shadow-md transition hover:scale-105 hover:bg-[#E6E6FA] sm:w-auto"
                >
                  <FaWhatsapp className="text-xl" />
                  Chat With Us
                  <ArrowUpRight size={17} />
                </a>

              </div>

            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#571C7A] px-4 py-12 text-white sm:px-6 sm:py-14 md:px-10 md:py-12">

        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 sm:gap-12 md:grid-cols-3 md:gap-10">

          {/* Brand Information */}
          <div>
            <h2 className="mb-4 text-xl font-bold sm:text-2xl">
  Shallom Brand
            </h2>

            <p className="max-w-sm text-sm leading-7 text-white/80">
              Your Home of Beautiful Interiors. We bring comfort,
              elegance and beauty into your home with our quality
              bedding and interior products.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-4 text-lg font-semibold">
              Quick Links
            </h3>

            <div className="flex flex-col gap-3 text-sm text-white/80">

              <a href="#home" className="transition hover:text-[#E6E6FA]">
                Home
              </a>

              <a href="#categories" className="transition hover:text-[#E6E6FA]">
                Categories
              </a>

              <a href="#products" className="transition hover:text-[#E6E6FA]">
                Our Products
              </a>

              <a href="#about" className="transition hover:text-[#E6E6FA]">
                About Us
              </a>

              <a href="#contact" className="transition hover:text-[#E6E6FA]">
                Contact Us
              </a>

              <Link
  to="/admin/login"
  className="mt-2 text-xs text-white/50 transition hover:text-white"
>
  Admin Login
</Link>

            </div>
          </div>

          {/* Social Media */}
          <div>
            <h3 className="mb-4 text-lg font-semibold">
              Follow Us
            </h3>

            <div className="flex items-center gap-7 text-2xl sm:gap-5">
              <a
                href="https://www.instagram.com/shallombeddings_n_interiors?mdxt=MXBuY2hoZ2puMDVjbw=="
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="transition hover:scale-125 hover:text-[#E6E6FA]"
              >
                <FaInstagram />
              </a>

              <a
                href="https://www.facebook.com/share/1KEKsfzuSo/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="transition hover:scale-125 hover:text-[#E6E6FA]"
              >
                <FaFacebook />
              </a>

              <a
                href="https://vm.tiktok.com/ZS9fvVPVGq7te-mLTVa/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok"
                className="transition hover:scale-125 hover:text-[#E6E6FA]"
              >
                <FaTiktok />
              </a>

              <a
                href="https://wa.me/2349134925702"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="transition hover:scale-125 hover:text-[#E6E6FA]"
              >
                <FaWhatsapp />
              </a>

            </div>
          </div>

        </div>

        {/* Copyright */}
        <div className="mx-auto mt-10 max-w-7xl border-t border-white/20 px-2 pt-6 text-center text-xs leading-6 text-white/70 sm:text-sm">
          © 2026 Shallom Brand. All Rights Reserved.
        </div>

      </footer>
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

export default Home;
