import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";

interface OrderItem {
  product_id: number;
  name: string;
  description: string;
  price: number;
  quantity: number;
  subtotal: number;
  image: string;
  color: string | null;
}

interface Order {
  id: string;
  customer_name: string;
  phone_number: string;
  email: string;
  state: string;
  city: string;
  delivery_address: string;
  delivery_instructions: string | null;
  order_items: OrderItem[];
  total_amount: number;
  order_status: string;
  payment_status: string;
  created_at: string;
  archived_at: string | null;
}

function ArchivedOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [restoringOrderId, setRestoringOrderId] = useState<string | null>(
    null
  );

  useEffect(() => {
    let isMounted = true;

    const fetchArchivedOrders = async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .not("archived_at", "is", null)
        .order("archived_at", { ascending: false });

      if (!isMounted) return;

      if (error) {
        setError("Unable to load archived orders. Please try again.");
        console.error("Archived orders error:", error);
      } else {
        setOrders((data || []) as Order[]);
        setError("");
      }

      setLoading(false);
    };

    fetchArchivedOrders();

    const channel = supabase
      .channel("archived-orders-realtime")
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "orders",
        },
        () => {
          fetchArchivedOrders();
        }
      )
      .subscribe();

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
    };
  }, []);

  const restoreOrder = async (orderId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to restore this order? It will return to the active Customer Orders page."
    );

    if (!confirmed) return;

    setRestoringOrderId(orderId);

    const { data, error } = await supabase
      .from("orders")
      .update({ archived_at: null })
      .eq("id", orderId)
      .not("archived_at", "is", null)
      .select("id")
      .maybeSingle();

    setRestoringOrderId(null);

    if (error) {
      alert("Unable to restore order. Please try again.");
      console.error("Restore order error:", error);
      return;
    }

    if (!data) {
      alert(
        "This order could not be restored. It may already have been restored or you may not have permission."
      );
      return;
    }

    setOrders((previousOrders) =>
      previousOrders.filter((order) => order.id !== orderId)
    );

    alert("Order restored successfully!");
  };

  const formatCurrency = (amount: number) =>
    `₦${Number(amount).toLocaleString("en-NG")}`;

  return (
    <div className="min-h-screen bg-[#F5F0FA]">
      <header className="bg-[#571C7A] px-4 py-4 text-white sm:px-6 sm:py-5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold">
            Shallom Brand
          </h1>

          <Link
            to="/admin/orders"
            className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-[#571C7A] transition hover:bg-[#E6E6FA] sm:px-5 sm:text-base"
          >
            Back to Customer Orders
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <h2 className="text-2xl font-bold text-[#571C7A] sm:text-3xl">
          Archived Orders
        </h2>

        <p className="mt-2 text-sm leading-6 text-gray-600 sm:text-base">
          View previously archived orders and restore them whenever necessary.
        </p>

        <div className="mt-6 rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">
            Total Archived Orders
          </p>

          <h3 className="mt-2 text-3xl font-bold text-[#571C7A]">
            {orders.length}
          </h3>
        </div>

        {loading && (
          <p className="mt-8 text-[#571C7A]">
            Loading archived orders...
          </p>
        )}

        {error && (
          <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
            {error}
          </div>
        )}

        {!loading && !error && orders.length === 0 && (
          <div className="mt-8 rounded-xl bg-white p-8 text-center shadow-sm">
            <div className="text-4xl">📦</div>

            <h3 className="mt-3 text-lg font-bold text-[#571C7A]">
              No Archived Orders
            </h3>

            <p className="mt-2 text-sm text-gray-600">
              Orders you archive will appear here.
            </p>
          </div>
        )}

        {!loading && !error && orders.length > 0 && (
          <div className="mt-8 space-y-6">
            {orders.map((order) => (
              <div
                key={order.id}
                className="rounded-xl bg-white p-4 shadow-sm sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-[#571C7A] sm:text-xl">
                      Order #{order.id.slice(0, 8)}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      Order Date:{" "}
                      {new Date(order.created_at).toLocaleString()}
                    </p>

                    <p className="mt-1 text-sm font-medium text-purple-700">
                      Archived:{" "}
                      {order.archived_at
                        ? new Date(order.archived_at).toLocaleString()
                        : "Not available"}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-lg bg-purple-100 px-3 py-2 text-sm font-semibold text-[#571C7A]">
                      {order.order_status.toUpperCase()}
                    </span>

                    <span
                      className={`rounded-lg px-3 py-2 text-sm font-semibold ${
                        order.payment_status === "paid"
                          ? "bg-green-100 text-green-700"
                          : order.payment_status === "refunded"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      Payment: {order.payment_status}
                    </span>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <h4 className="font-semibold text-[#571C7A]">
                      Customer Details
                    </h4>

                    <p className="mt-2 text-sm text-gray-600">
                      Name: {order.customer_name}
                    </p>

                    <p className="mt-1 text-sm text-gray-600">
                      Phone: {order.phone_number}
                    </p>

                    <p className="mt-1 break-all text-sm text-gray-600">
                      {order.email}
                    </p>
                  </div>

                  <div>
                    <h4 className="font-semibold text-[#571C7A]">
                      Delivery Details
                    </h4>

                    <p className="mt-2 break-words text-sm text-gray-600">
                      {order.delivery_address}
                    </p>

                    <p className="mt-1 text-sm text-gray-600">
                      {order.city}, {order.state}
                    </p>

                    {order.delivery_instructions && (
                      <p className="mt-1 text-sm text-gray-600">
                        Instructions: {order.delivery_instructions}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-6 border-t pt-5">
                  <h4 className="font-semibold text-[#571C7A]">
                    Ordered Products
                  </h4>

                  <div className="mt-3 space-y-3">
                    {order.order_items?.map((item, index) => (
                      <div
                        key={`${item.product_id}-${index}`}
                        className="flex flex-col gap-3 rounded-lg bg-[#F5F0FA] p-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                      >
                        <div>
                          <p className="font-semibold text-gray-800">
                            {item.name}
                          </p>

                          <p className="mt-1 text-sm text-gray-600">
                            Description: {item.description || "No description"}
                          </p>

                          <p className="mt-1 text-sm text-gray-600">
                            Colour: {item.color || "Not specified"}
                          </p>

                          <p className="mt-1 text-sm text-gray-600">
                            Quantity: {item.quantity}
                          </p>

                          <p className="mt-1 text-sm text-gray-600">
                            Unit Price: {formatCurrency(item.price)}
                          </p>
                        </div>

                        <div className="text-left sm:text-right">
                          <p className="text-xs text-gray-500">
                            Subtotal
                          </p>

                          <p className="font-semibold text-[#571C7A]">
                            {formatCurrency(item.subtotal)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                    <span className="font-bold text-gray-700">
                      Order Total
                    </span>

                    <span className="text-lg font-bold text-[#571C7A] sm:text-xl">
                      {formatCurrency(order.total_amount)}
                    </span>
                  </div>
                </div>

                <div className="mt-6 flex justify-end border-t pt-5">
                  <button
                    type="button"
                    onClick={() => restoreOrder(order.id)}
                    disabled={restoringOrderId === order.id}
                    className="w-full rounded-lg bg-[#571C7A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#8B5BA5] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                  >
                    {restoringOrderId === order.id
                      ? "Restoring..."
                      : "↩ Restore Order"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default ArchivedOrders;