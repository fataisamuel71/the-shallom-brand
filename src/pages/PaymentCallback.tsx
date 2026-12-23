import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { supabase } from "../lib/supabase";

function PaymentCallback() {
  const [searchParams] = useSearchParams();
  const { clearCart } = useCart();

  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [reviewRequired, setReviewRequired] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const verificationStarted = useRef(false);
  const reference = searchParams.get("reference");
  const trackingToken = searchParams.get("tracking");
   
  useEffect(() => {
    if (verificationStarted.current) return;

    verificationStarted.current = true;

    const verifyPayment = async () => {
            // Local-only receipt preview. Never enabled in production.
      if (
        import.meta.env.DEV &&
        searchParams.get("preview") === "receipt"
      ) {
        setReviewRequired(false);
        setSuccess(true);
        setLoading(false);
        return;
      }
      if (!reference) {
        setErrorMessage("No payment reference was provided.");
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase.functions.invoke(
          "verify-payment",
          {
            body: { reference },
          }
        );

        if (error) {
          throw error;
        }

      if (!data?.success) {
  throw new Error(
    data?.error || "Payment verification was unsuccessful."
  );
}
setReviewRequired(data.review_required === true);

// Track successful purchase in Google Analytics
const transactionId = String(data.transaction_id);
const trackedPurchaseKey = `shallom-purchase-tracked-${transactionId}`;

if (
  data.purchase_event_eligible === true &&
  typeof window.gtag === "function" &&
  !localStorage.getItem(trackedPurchaseKey)
) {
  window.gtag("event", "purchase", {
    transaction_id: transactionId,
    value: Number(data.total_amount),
    currency: "NGN",
    items: data.order_items.map(
      (item: {
        product_id: number;
        name: string;
        price: number;
        quantity: number;
      }) => ({
        item_id: String(item.product_id),
        item_name: item.name.trim(),
        price: Number(item.price),
        quantity: Number(item.quantity),
      })
    ),
  });

  localStorage.setItem(trackedPurchaseKey, "true");
}

clearCart();
setSuccess(true);

      } catch (error) {
        console.error("Payment verification error:", error);

        setErrorMessage(
          error instanceof Error
            ? error.message
            : "We could not verify your payment."
        );

      } finally {
        setLoading(false);
      }
    };

    verifyPayment();
  }, [reference, clearCart]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-purple-50 px-6">
      <div className="w-full max-w-lg rounded-2xl bg-white p-8 text-center shadow-lg">

        {loading && (
          <>
            <h1 className="mb-4 text-2xl font-bold text-[#571C7A]">
              Verifying Payment...
            </h1>

            <p className="text-gray-600">
              Please wait while we confirm your payment with Paystack.
            </p>
          </>
        )}

{success && (
  <>
    <h1 className="mb-4 text-2xl font-bold text-green-600">
      {reviewRequired
        ? "Payment Received – Order Under Review"
        : "Payment Successful!"}
    </h1>

    <p className="mb-6 text-base font-medium leading-8 text-gray-800">
      Your payment has been confirmed successfully.

      Thank you for shopping with The Shallom Brand!

      <br /><br />

      <strong className="font-extrabold text-[#3B0D55]">
        Please be rest assured that your order is receiving our immediate
        attention.
      </strong>

      Our team will begin attending to your order to ensure a smooth
      fulfilment process.

      <br /><br />

      We sincerely appreciate your trust in The Shallom Brand.
      Thank you for choosing us!
    </p>

    {trackingToken ? (
      <Link
        to={`/track/${trackingToken}`}
        className="mb-4 inline-block w-full rounded-lg bg-[#571C7A] px-6 py-3 font-semibold text-white transition hover:bg-purple-800"
      >
        View & Download Your Receipt
      </Link>
    ) : (
      <p className="mb-4 text-sm text-orange-600">
        Your receipt link is unavailable. Please contact the store
        for assistance.
      </p>
    )}

    <Link
      to="/"
      className="inline-block text-sm font-medium text-[#571C7A] hover:underline"
    >
      Return to Home
    </Link>
  </>
)}

        {!loading && !success && (
          <>
            <h1 className="mb-4 text-2xl font-bold text-red-600">
              Payment Verification Failed
            </h1>

            <p className="mb-6 text-gray-600">
              {errorMessage}
            </p>

            <Link
              to="/"
              className="inline-block rounded-lg bg-[#571C7A] px-6 py-3 font-semibold text-white hover:bg-purple-800"
            >
              Return to Home
            </Link>
          </>
        )}

      </div>
    </div>
  );
}

export default PaymentCallback;