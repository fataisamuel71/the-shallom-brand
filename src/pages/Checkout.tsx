import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { supabase } from "../lib/supabase";

type CheckoutDetails = {
  customerName: string;
  phoneNumber: string;
  email: string;
  state: string;
  city: string;
  deliveryAddress: string;
  deliveryInstructions: string;
};

const CHECKOUT_STORAGE_KEY = "shallom-checkout-details";

const getSavedCheckoutDetails = (): CheckoutDetails => {
  const emptyDetails: CheckoutDetails = {
    customerName: "",
    phoneNumber: "",
    email: "",
    state: "",
    city: "",
    deliveryAddress: "",
    deliveryInstructions: "",
  };

  try {
    const savedDetails = sessionStorage.getItem(CHECKOUT_STORAGE_KEY);

    return savedDetails
      ? { ...emptyDetails, ...JSON.parse(savedDetails) }
      : emptyDetails;
  } catch {
    return emptyDetails;
  }
};

function Checkout() {
  const { cartItems } = useCart();

 const [savedDetails] = useState(getSavedCheckoutDetails);

const [customerName, setCustomerName] = useState(savedDetails.customerName);
const [phoneNumber, setPhoneNumber] = useState(savedDetails.phoneNumber);
const [email, setEmail] = useState(savedDetails.email);
const [state, setState] = useState(savedDetails.state);
const [city, setCity] = useState(savedDetails.city);
const [deliveryAddress, setDeliveryAddress] = useState(savedDetails.deliveryAddress);
const [deliveryInstructions, setDeliveryInstructions] = useState(savedDetails.deliveryInstructions);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  useEffect(() => {
  const handlePageShow = () => {
    setLoading(false);
  };

  window.addEventListener("pageshow", handlePageShow);

  return () => {
    window.removeEventListener("pageshow", handlePageShow);
  };
}, []);
  useEffect(() => {
  const checkoutDetails: CheckoutDetails = {
    customerName,
    phoneNumber,
    email,
    state,
    city,
    deliveryAddress,
    deliveryInstructions,
  };

  try {
    sessionStorage.setItem(
      CHECKOUT_STORAGE_KEY,
      JSON.stringify(checkoutDetails)
    );
  } catch (error) {
    console.error("Unable to save checkout details:", error);
  }
}, [
  customerName,
  phoneNumber,
  email,
  state,
  city,
  deliveryAddress,
  deliveryInstructions,
]);

  const totalAmount = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const totalItems = cartItems.reduce(
  (total, item) => total + item.quantity,
  0
);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
  event.preventDefault();

  setLoading(true);
  setErrorMessage("");

  try {
    const { data, error } = await supabase.functions.invoke(
      "initialize-payment",
      {
        body: {
          customer: {
            customer_name: customerName,
            phone_number: phoneNumber,
            email,
            state,
            city,
            delivery_address: deliveryAddress,
            delivery_instructions: deliveryInstructions,
          },
          items: cartItems.map((item) => ({
            product_id: item.id,
            quantity: item.quantity,
          })),
        },
      }
    );

    if (error) {
      throw error;
    }

    if (!data?.authorization_url) {
      throw new Error(
        data?.error || "Unable to initialize payment."
      );
    }

    window.location.assign(data.authorization_url);

  } catch (error) {
    console.error("Payment initialization error:", error);

    setErrorMessage(
      error instanceof Error
        ? error.message
        : "Unable to proceed to payment. Please try again."
    );

    setLoading(false);
  }
};


  if (cartItems.length === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-purple-50 px-6">
        <h1 className="mb-4 text-2xl font-bold text-[#571C7A]">
          Your cart is empty
        </h1>

        <Link
          to="/"
          className="rounded-lg bg-[#571C7A] px-6 py-3 font-semibold text-white"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-purple-50 px-4 py-8 sm:px-6 sm:py-10 md:px-16 md:py-12">
      <div className="mx-auto max-w-5xl">

        <Link
          to="/cart"
          className="mb-6 inline-block font-medium text-[#571C7A]"
        >
          ← Back to Cart
        </Link>

        <h1 className="mb-6 text-2xl font-bold text-[#571C7A] sm:mb-8 sm:text-3xl">
          Checkout
        </h1>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">

          <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-xl bg-white p-4 shadow-sm sm:p-6 lg:col-span-2"
          >
            
            <h2 className="mb-4 text-lg font-bold text-[#571C7A] sm:text-xl">
  Customer Information
</h2>

            <div>
              <label className="mb-2 block font-medium">
                Full Name
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full rounded-lg border border-purple-200 p-3 outline-none focus:border-[#571C7A]"
                placeholder="Enter your full name"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium">
                Phone Number
              </label>
              <input
                type="tel"
                required
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full rounded-lg border border-purple-200 p-3 outline-none focus:border-[#571C7A]"
                placeholder="Enter your phone number"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full min-w-0 rounded-lg border border-purple-200 p-3 text-base outline-none transition focus:border-[#571C7A] focus:ring-2 focus:ring-purple-200"
                placeholder="Enter your email address"
              />
            </div>

          <h2 className="pt-4 text-lg font-bold text-[#571C7A] sm:text-xl">
  Delivery Information
</h2>

            <div>
              <label className="mb-2 block font-medium">
                State
              </label>
              <input
                type="text"
                required
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full min-w-0 rounded-lg border border-purple-200 p-3 text-base outline-none transition focus:border-[#571C7A] focus:ring-2 focus:ring-purple-200"
                placeholder="Enter your state"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium">
                City / Town
              </label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full min-w-0 rounded-lg border border-purple-200 p-3 text-base outline-none transition focus:border-[#571C7A] focus:ring-2 focus:ring-purple-200"
               placeholder="Enter your city or town"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium">
                Full Delivery Address
              </label>
              <textarea
                required
                rows={3}
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                className="w-full min-w-0 rounded-lg border border-purple-200 p-3 text-base outline-none transition focus:border-[#571C7A] focus:ring-2 focus:ring-purple-200"
                placeholder="Enter your complete delivery address"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium">
                Additional Delivery Instructions (Optional)
              </label>
              <textarea
                rows={3}
                value={deliveryInstructions}
                onChange={(e) => setDeliveryInstructions(e.target.value)}
                className="w-full min-w-0 rounded-lg border border-purple-200 p-3 text-base outline-none transition focus:border-[#571C7A] focus:ring-2 focus:ring-purple-200"
                placeholder="Any additional information for delivery?"
              />
            </div>

            {errorMessage && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#571C7A] px-6 py-4 font-semibold text-white transition hover:bg-purple-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Initializing Payment..." : "Proceed to Payment"}
            </button>
          </form>

          <div className="h-fit rounded-xl bg-white p-4 shadow-sm sm:p-6">
            <h2 className="mb-5 text-lg font-bold text-[#571C7A] sm:mb-6 sm:text-xl">
  Your Order
</h2>

            {cartItems.map((item) => (
  <div
    key={item.id}
    className="mb-5 border-b border-purple-100 pb-5"
  >
    <div className="flex justify-between gap-4">
      <div>
        <p className="font-semibold text-gray-800">
          {item.name}
        </p>

        <p className="mt-1 text-sm text-gray-500">
          {item.description}
        </p>

        <p className="mt-2 text-sm text-gray-600">
          Colour: {item.color || "Not specified"}
        </p>

        <p className="text-sm text-gray-600">
          Quantity: {item.quantity}
        </p>

        <p className="text-sm text-gray-600">
          Unit Price: ₦{item.price.toLocaleString("en-NG")}
        </p>
      </div>

      <div className="shrink-0 text-right">
        <p className="font-semibold text-[#571C7A]">
          ₦{(item.price * item.quantity).toLocaleString("en-NG")}
        </p>

        <p className="mt-1 text-xs text-gray-500">
          Subtotal
        </p>
      </div>
    </div>
  </div>
))}
    
<div className="space-y-3 border-t border-purple-200 pt-4">

  <div className="flex justify-between text-sm">
    <span className="text-gray-600">
      Total Items
    </span>
    <span className="font-semibold">
      {totalItems}
    </span>
  </div>

  <div className="flex justify-between">
    <span className="font-semibold text-[#571C7A]">
      Products Subtotal
    </span>

    <span className="font-bold text-[#571C7A]">
      ₦{totalAmount.toLocaleString("en-NG")}
    </span>
  </div>

  <div className="flex justify-between text-sm">
    <span className="text-gray-600">
      Delivery Fee
    </span>
    <span className="text-gray-600">
      To be communicated
    </span>
  </div>

  <div className="flex justify-between border-t border-purple-200 pt-3">
    <span className="text-lg font-bold text-[#571C7A]">
      Total Payable
    </span>

    <span className="text-lg font-bold text-[#571C7A] sm:text-xl">
  ₦{totalAmount.toLocaleString("en-NG")}
</span>
  </div>

</div>

            <p className="mt-4 text-sm text-gray-500">
              Delivery charges will be communicated separately.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Checkout;