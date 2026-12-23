import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { Trash2, Plus, Minus } from "lucide-react";

function CartPage() {
  const {
  cartItems,
  increaseQuantity,
  decreaseQuantity,
  removeFromCart,
  clearCart
} = useCart();

  const totalAmount = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );
const whatsappMessage = `
Hello Shallom Brand! I would like to place an order.

========================
       MY ORDER DETAILS
========================

${cartItems
  .map(
    (item, index) =>
      `${index + 1}. ${item.name}
Description: ${item.description}
Colour: ${item.color || "Not specified"}
Quantity: ${item.quantity}
Unit Price: ₦${item.price.toLocaleString("en-NG")}
Subtotal: ₦${(item.price * item.quantity).toLocaleString("en-NG")}`
  )
  .join("\n\n")}

========================
       ORDER SUMMARY
========================

Total Items: ${cartItems.reduce((total, item) => total + item.quantity, 0)}
Total Amount: ₦${totalAmount.toLocaleString("en-NG")}

========================

Please confirm product availability, delivery fee and delivery details.
`;
const whatsappLink = `https://wa.me/2349134925702?text=${encodeURIComponent(
  whatsappMessage
)}`;

  return (
    <div className="min-h-screen bg-white px-4 py-8 sm:px-6 sm:py-10 md:px-16 md:py-12">

      {/* Page Heading */}
      <div className="mb-8">
        <Link
          to="/"
          className="mb-5 inline-block text-sm font-medium text-[#571C7A] hover:text-purple-900"
        >
          ← Continue Shopping
        </Link>


        <h1 className="text-2xl font-bold text-[#571C7A] sm:text-3xl md:text-4xl">
          My Shopping Cart
        </h1>
      </div>

      {cartItems.length === 0 ? (
        <div className="rounded-xl bg-purple-50 px-4 py-12 text-center sm:px-6 sm:py-16">
          <h2 className="mb-3 text-xl font-semibold text-[#571C7A]">
            Your cart is empty
          </h2>

          <p className="mb-6 text-gray-600">
            You haven't added any products to your cart yet.
          </p>

          <Link
            to="/"
            className="inline-block rounded-lg bg-[#571C7A] px-6 py-3 font-semibold text-white transition hover:bg-purple-800"
          >
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">

        
          
          {/* Cart Products */}
<div className="space-y-6 lg:col-span-2">
  {cartItems.map((item) => (
    <div
      key={item.id}
      className="flex flex-col gap-4 rounded-xl border border-purple-100 p-4 shadow-sm sm:flex-row sm:gap-5 sm:p-5"
    >
      {/* Product Image */}
      <img
        src={item.image}
        alt={item.name}
        className="h-48 w-full rounded-lg object-cover sm:h-40 sm:w-40"
      />

      {/* Product Information */}
      <div className="flex-1">
        <p className="mb-2 text-sm text-purple-500">
          {item.category}
        </p>

        <h2 className="mb-2 text-base font-semibold text-[#571C7A] sm:text-lg">
          {item.name}
        </h2>

        <p className="mb-3 font-bold text-[#571C7A]">
          ₦{item.price.toLocaleString("en-NG")}
        </p>

        {/* Quantity Controls */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => decreaseQuantity(item.id)}
            className="flex h-9 w-9 items-center justify-center rounded-md border border-purple-200 text-[#571C7A] transition hover:bg-purple-50"
            aria-label="Decrease quantity"
          >
            <Minus size={16} />
          </button>

          <span className="min-w-8 text-center font-semibold">
            {item.quantity}
          </span>

          <button
            type="button"
            onClick={() => increaseQuantity(item.id)}
            className="flex h-9 w-9 items-center justify-center rounded-md border border-purple-200 text-[#571C7A] transition hover:bg-purple-50"
            aria-label="Increase quantity"
          >
            <Plus size={16} />
          </button>
        </div>

        {/* Remove Product */}
        <button
          type="button"
          onClick={() => removeFromCart(item.id)}
          className="mt-4 flex items-center gap-2 text-sm font-medium text-red-600 transition hover:text-red-800"
        >
          <Trash2 size={16} />
          Remove Item
        </button>
      </div>

      {/* Product Subtotal */}
      <div className="font-bold text-[#571C7A] sm:text-right">
        ₦{(item.price * item.quantity).toLocaleString("en-NG")}
      </div>
    </div>
  ))}
</div>

          {/* Order Summary */}
          <div className="h-fit rounded-xl border border-purple-100 p-4 shadow-sm sm:p-6">
            <h2 className="mb-6 text-xl font-bold text-[#571C7A]">
              Order Summary
            </h2>

            <div className="mb-4 flex justify-between text-gray-600">
              <span>Total Items</span>
              <span>
                {cartItems.reduce(
                  (total, item) => total + item.quantity,
                  0
                )}
              </span>
            </div>

            <div className="mb-6 flex justify-between border-t border-purple-100 pt-4">
              <span className="font-semibold text-[#571C7A]">
                Total Amount
              </span>

              <span className="text-lg font-bold text-[#571C7A] sm:text-xl">
                ₦{totalAmount.toLocaleString("en-NG")}
              </span>
            </div>

            <Link
              to="/"
              className="block rounded-lg bg-[#571C7A] px-5 py-3 text-center font-semibold text-white transition hover:bg-purple-800"
            >
              Continue Shopping
            </Link>

            <Link
  to="/checkout"
  className="mt-4 block w-full rounded-lg bg-[#8B5BA5] px-5 py-3 text-center font-semibold text-white transition duration-300 hover:bg-[#C084FC] hover:text-[#571C7A]"
>
  Proceed to Checkout
</Link>
<a
  href={whatsappLink}
  target="_blank"
  rel="noopener noreferrer"
  className="mt-4 block rounded-lg bg-green-600 px-5 py-3 text-center font-semibold text-white transition hover:bg-green-700"
>
  Order Entire Cart via WhatsApp
</a>

            <button
  type="button"
  onClick={() => {
    if (window.confirm("Are you sure you want to clear your entire cart?")) {
      clearCart();
    }
  }}
  className="mt-3 w-full rounded-lg border-2 border-red-500 px-5 py-3 font-semibold text-red-600 transition hover:bg-red-50"
>
  Clear Entire Cart
</button>

          </div>

        </div>
      )}
    </div>
  );
}

export default CartPage;