import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "../lib/supabase";

interface OrderItem {
  product_id: string;
  name: string;
  description?: string;
  color?: string | null;
  price: number;
  quantity: number;
  subtotal: number;
}

interface Order {
  id: string;
  order_items: OrderItem[];
  total_amount: number;
  order_status: string;
  payment_status: string;
  created_at: string;
}

function OrderTracking() {
  const { trackingToken } = useParams();
  const copyTrackingDetail = async (
  value: string,
  type: "token" | "link"
) => {
  try {
    await navigator.clipboard.writeText(value);
    setCopiedItem(type);

    setTimeout(() => {
      setCopiedItem(null);
    }, 2500);
  } catch (error) {
    console.error("Copy failed:", error);
    alert("Unable to copy. Please select and copy manually.");
  }
};

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copiedItem, setCopiedItem] = useState<"token" | "link" | null>(null);

  useEffect(() => {
    if (!trackingToken) {
      setError("Invalid tracking link.");
      setLoading(false);
      return;
    }

    let isMounted = true;

    const fetchOrder = async (initialLoad = false) => {
      try {
        const { data, error } = await supabase.functions.invoke(
          "get-order-by-tracking-token",
          {
            body: {
              tracking_token: trackingToken,
            },
          }
        );

        if (error) throw error;

        if (!data?.success || !data?.order) {
          throw new Error(data?.error || "Order could not be found.");
        }

        if (isMounted) {
          setOrder(data.order);
          setError("");
        }
      } catch (err) {
        console.error("Order tracking error:", err);

        if (isMounted && initialLoad) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to retrieve your order."
          );
        }
      } finally {
        if (isMounted && initialLoad) {
          setLoading(false);
        }
      }
    };

    fetchOrder(true);

    const interval = setInterval(() => {
      fetchOrder(false);
    }, 15000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [trackingToken]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
    }).format(Number(amount));
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString("en-NG", {
      dateStyle: "long",
      timeStyle: "short",
    });
  };

  const orderSteps = [
    {
      status: "pending",
      label: "Order Received",
      description: "Your order has been received.",
    },
    {
      status: "processing",
      label: "Processing",
      description: "Your order is being prepared.",
    },
    {
      status: "shipped",
      label: "Shipped",
      description: "Your order is on its way.",
    },
    {
      status: "delivered",
      label: "Delivered",
      description: "Your order has been delivered.",
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-purple-50">
        <p className="font-medium text-purple-700">
          Loading your order details...
        </p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-purple-50 px-6 text-center">
        <h1 className="mb-3 text-2xl font-bold text-purple-900">
          Order Not Found
        </h1>

        <p className="mb-6 text-gray-600">
          {error || "We could not retrieve your order."}
        </p>

        <Link
          to="/"
          className="rounded-lg bg-purple-700 px-6 py-3 font-semibold text-white hover:bg-purple-800"
        >
          Return to Home
        </Link>
      </div>
    );
  }

  const currentStatus = order.order_status?.toLowerCase();
  const paymentStatus = order.payment_status?.toLowerCase();

  const currentStep = orderSteps.findIndex(
    (step) => step.status === currentStatus
  );

  const isCancelled = currentStatus === "cancelled";
  const isPaid = paymentStatus === "paid";

  return (
    <main className="min-h-screen bg-purple-50 px-3 py-6 sm:px-5 sm:py-8 md:px-8 print:bg-white print:p-0">


<style>{`
  @page {
    size: A4;
    margin: 12mm;
  }

  @media print {
    html,
    body {
      width: 100% !important;
      margin: 0 !important;
      padding: 0 !important;
      background: white !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    body {
      font-size: 10pt !important;
    }

    .receipt-container {
      width: 100% !important;
      max-width: none !important;
      margin: 0 !important;
      padding: 0 !important;
      border: none !important;
      border-radius: 0 !important;
      box-shadow: none !important;
      overflow: visible !important;
    }

    .receipt-page-one,
    .receipt-page-two {
      width: 100% !important;
      margin: 0 !important;
      padding: 0 !important;
      break-before: auto !important;
      break-after: auto !important;
      page-break-before: auto !important;
      page-break-after: auto !important;
    }

    .receipt-section,
    .receipt-product,
    tr {
      break-inside: avoid !important;
      page-break-inside: avoid !important;
    }

    .no-print {
      display: none !important;
    }

    table {
      width: 100% !important;
      border-collapse: collapse !important;
      font-size: 9pt !important;
    }

    th,
    td {
      padding: 7px !important;
    }

    thead {
      display: table-header-group;
    }

    img {
      max-width: 180px !important;
      height: auto !important;
    }

    .receipt-page-one,
    .receipt-page-two {
      color: #222 !important;
    }
  }
`}</style>


      <div className="mx-auto max-w-4xl">

      <div className="receipt-container overflow-hidden rounded-xl border border-purple-100 bg-white shadow-xl sm:rounded-2xl">

          {/* PAGE ONE */}

          <div className="receipt-page-one">

            {/* Brand Header */}

            <header className="border-b-4 border-purple-300 bg-white px-4 py-5 text-center sm:px-6 sm:py-6 md:px-10">

              <img
                src="/products/shallom-logo-enhanced.png"
                alt="TSB - The Shallom Brand"
                className="mx-auto h-auto w-56 max-w-full object-contain md:w-64"
              />

              <p className="mt-3 text-sm font-bold tracking-widest text-purple-900">
                BEDDINGS & INTERIORS
              </p>

              <p className="mt-2 text-sm text-gray-500">
                Your comfort, our passion.
              </p>

              {isPaid && (
                <div className="mt-5 flex justify-center">
                  <span className="rounded-full border-2 border-green-600 px-6 py-2 text-sm font-extrabold tracking-widest text-green-700">
                    ✓ PAYMENT CONFIRMED
                  </span>
                </div>
              )}

            </header>

            <div className="p-4 sm:p-6 md:p-9">

              {/* Order Details */}

              <section className="receipt-section mb-6 flex flex-col justify-between gap-4 border-b border-gray-200 pb-5 sm:flex-row">

                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-purple-500">
                    Customer Receipt
                  </p>

                  <h2 className="mt-2 text-xl font-bold text-purple-950 sm:text-2xl">
                    Order Details
                  </h2>

                  <p className="mt-2 text-sm text-gray-500">
                    Order Number
                  </p>

                  <p className="text-base font-semibold text-purple-900 sm:text-lg">
                    #{order.id.slice(0, 8).toUpperCase()}
                  </p>
                </div>

                <div className="sm:text-right">
                  <p className="text-sm text-gray-500">
                    Order Date
                  </p>

                  <p className="font-semibold text-gray-800">
                    {formatDate(order.created_at)}
                  </p>

                  <div className="mt-3 flex flex-col gap-2 sm:items-end">

                    <span
                      className={`rounded-full px-4 py-2 text-sm font-bold capitalize ${
                        isPaid
                          ? "bg-green-100 text-green-700"
                          : paymentStatus === "failed"
                          ? "bg-red-100 text-red-700"
                          : "bg-yellow-100 text-yellow-800"
                      }`}
                    >
                      Payment: {paymentStatus}
                    </span>

                    <span className="rounded-full bg-purple-100 px-4 py-2 text-sm font-bold capitalize text-purple-800">
                      Order: {currentStatus}
                    </span>

                  </div>
                </div>

              </section>

              {/* Order Progress */}

              <section className="receipt-section mb-7">

                <h3 className="mb-4 text-lg font-bold text-purple-950">
                  Order Progress
                </h3>

                {isCancelled ? (
                  <div className="rounded-xl bg-red-50 p-4 font-semibold text-red-700">
                    This order has been cancelled.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-4">

                    {orderSteps.map((step, index) => {
                      const completed = currentStep >= index;

                      return (
                        <div
                          key={step.status}
                          className="rounded-xl border border-purple-100 p-3 text-center"
                        >
                          <div
                            className={`mx-auto flex h-9 w-9 items-center justify-center rounded-full font-bold ${
                              completed
                                ? "bg-purple-700 text-white"
                                : "bg-gray-100 text-gray-400"
                            }`}
                          >
                            {completed ? "✓" : index + 1}
                          </div>

                          <h4
                            className={`mt-2 text-sm font-bold ${
                              completed
                                ? "text-purple-900"
                                : "text-gray-400"
                            }`}
                          >
                            {step.label}
                          </h4>

                          <p className="mt-1 text-xs text-gray-500">
                            {step.description}
                          </p>
                        </div>
                      );
                    })}

                  </div>
                )}

              </section>

            </div>
          </div>

          {/* PAGE TWO */}

          <div className="receipt-page-two">

            <div className="p-4 sm:p-6 md:p-9">

              {/* Purchased Products */}

              <section className="receipt-section mb-7 border-t border-gray-200 pt-5">

                <h3 className="mb-4 text-lg font-bold text-purple-950">
                  Purchased Products
                </h3>

                <div className="overflow-x-auto">

                  <table className="w-full text-left text-sm">

                    <thead>
                      <tr className="bg-purple-50 text-xs uppercase text-purple-800">
                        <th className="px-3 py-3">Product</th>
                        <th className="px-3 py-3 text-center">Qty</th>
                        <th className="px-3 py-3 text-right">Price</th>
                        <th className="px-3 py-3 text-right">Subtotal</th>
                      </tr>
                    </thead>

                    <tbody>

                      {order.order_items.map((item, index) => (
                        <tr
                          key={`${item.product_id}-${index}`}
                          className="receipt-product border-b border-gray-100"
                        >
                          <td className="px-3 py-4">

                            <p className="font-bold text-gray-800">
                              {item.name}
                            </p>

                            {item.description && (
                              <p className="mt-1 text-xs text-gray-500">
                                {item.description}
                              </p>
                            )}

                            {item.color && (
                              <p className="mt-1 text-xs text-gray-500">
                                Colour: {item.color}
                              </p>
                            )}

                          </td>

                          <td className="px-3 py-4 text-center text-gray-700">
                            {item.quantity}
                          </td>

                          <td className="px-3 py-4 text-right text-gray-700">
                            {formatCurrency(item.price)}
                          </td>

                          <td className="px-3 py-4 text-right font-semibold text-gray-800">
                            {formatCurrency(item.subtotal)}
                          </td>
                        </tr>
                      ))}

                    </tbody>
                  </table>

                </div>

                {/* Order Total */}

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-purple-50 p-4 sm:p-5">

                  <span className="text-lg font-bold text-purple-950">
                    Order Total
                  </span>

                  <span className="text-xl font-extrabold text-purple-800">
                    {formatCurrency(order.total_amount)}
                  </span>

                </div>

              </section>

              {/* Payment Information */}

              <section className="receipt-section mb-7 border-t border-gray-200 pt-5">

                <h3 className="mb-4 text-lg font-bold text-purple-950">
                  Payment Information
                </h3>

                <div className="rounded-xl bg-gray-50 p-5">

                  <div className="flex justify-between gap-4">
                    <span className="text-sm text-gray-500">
                      Payment Status
                    </span>

                    <span
                      className={`font-bold capitalize ${
                        isPaid ? "text-green-700" : "text-yellow-700"
                      }`}
                    >
                      {paymentStatus}
                    </span>
                  </div>

                </div>

                {!isPaid && (
                  <p className="mt-4 rounded-lg bg-yellow-50 p-4 text-sm text-yellow-800">
                    Your payment has not been confirmed as successful.
                    Please check your payment status before treating this
                    as a paid receipt.
                  </p>
                )}

              </section>

                {/* Important Order Tracking Details */}

{trackingToken && (
  <section className="receipt-section mb-7 rounded-xl border-2 border-red-200 bg-red-50 p-5">

    <h3 className="mb-3 text-lg font-bold text-[#9B3F3F]">
      IMPORTANT: SAVE YOUR ORDER TRACKING DETAILS
    </h3>

    <p className="mb-5 text-sm leading-6 text-[#8F4545]">
      Please save your tracking token immediately. You will need it
to check your order status and monitor its progress later.
Keep it somewhere safe.
    </p>

    <div className="mb-5">
      <p className="mb-2 text-sm font-bold text-[#8F4545]">
        YOUR TRACKING TOKEN:
      </p>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="min-w-0 flex-1 break-all rounded-lg border border-red-200 bg-white p-3 font-mono text-sm text-[#9B3F3F]">
          {trackingToken}
        </div>

        <button
          type="button"
          onClick={() => copyTrackingDetail(trackingToken, "token")}
          className="rounded-lg bg-[#A34747] px-4 py-3 text-sm font-semibold text-white hover:bg-[#873838]"
        >
          {copiedItem === "token" ? "Copied!" : "Copy Token"}
        </button>
      </div>
    </div>

    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <Link
        to={`/track/${trackingToken}`}
        target="_blank"
        rel="noopener noreferrer"
        className="no-print text-sm font-semibold text-red-600 underline"
      >
        Open Your Tracking Link
      </Link>

      <button
        type="button"
        onClick={() =>
          copyTrackingDetail(
            `${window.location.origin}/track/${trackingToken}`,
            "link"
          )
        }
        className="no-print rounded-lg bg-[#A34747] px-4 py-3 text-sm font-semibold text-white hover:bg-[#873838]"
      >
        {copiedItem === "link" ? "Copied!" : "Copy Link"}
      </button>
    </div>

  </section>
)}

              {/* Thank You Footer */}

              {/* Thank You Footer */}

<section className="receipt-section border-t border-purple-200 py-7 text-center">

  <h3
    className="text-2xl font-bold text-purple-900 sm:text-3xl"
    style={{ fontFamily: "'Great Vibes', cursive" }}
  >
    Thank You!
  </h3>

  <p className="mt-3 font-semibold text-purple-950">
    Thank you for shopping with The Shallom Brand!
  </p>

  <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-gray-600">
    We sincerely appreciate your trust in us.

    {isPaid && (
      <>
        <br /><br />
        <strong className="text-[#571C7A]">
          Please rest assured that your order is receiving our immediate attention.
        </strong>

        Our team will begin attending to your order to ensure a smooth fulfilment process.
      </>
    )}
  </p>

  <p className="mt-4 text-sm text-gray-500">
    We appreciate your patronage and look forward to serving you again.
  </p>

  <div className="mt-5 space-y-1 text-sm text-gray-500">
    <p className="font-semibold text-purple-800">
      Customer Care
    </p>

    <p>
      +234 901 385 3128 | +234 913 492 5702
    </p>
  </div>

</section>
            </div>
          </div>

        </div>

        {/* Action Buttons */}

        <div className="no-print mt-7 flex flex-col gap-3 sm:flex-row">

          <button
            onClick={() => window.print()}
            className="flex-1 rounded-xl bg-purple-700 px-6 py-4 font-bold text-white shadow-lg transition hover:bg-purple-800"
          >
            Print / Save Receipt (PDF)
          </button>

          <Link
            to="/"
            className="flex-1 rounded-xl border-2 border-purple-700 bg-white px-6 py-4 text-center font-bold text-purple-700 transition hover:bg-purple-50"
          >
            Continue Shopping
          </Link>

        </div>

      </div>
    </main>
  );
}

export default OrderTracking;
