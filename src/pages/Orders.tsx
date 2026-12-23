import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";

interface Order {
  id: string;
  customer_name: string;
  phone_number: string;
  email: string;
  state: string;
  city: string;
  delivery_address: string;
  delivery_instructions: string | null;
  order_items: {
    product_id: number;
    name: string;
    description: string;
    price: number;
    quantity: number;
    subtotal: number;
    image: string;
    color: string | null;
  }[];
  total_amount: number;
  order_status: string;
  payment_status: string;
  created_at: string;
  archived_at: string | null;
}

function Orders() {
   const playNotificationSound = () => {
  const audioContext = new AudioContext();

  audioContext.resume().then(() => {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.type = "sine";
    oscillator.frequency.value = 880;

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(
      0.001,
      audioContext.currentTime + 0.5
    );

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.5);

    oscillator.onended = () => {
      audioContext.close();
    };
  });
};

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newOrdersCount, setNewOrdersCount] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(() => {
  return localStorage.getItem("shallom-notification-sound") === "true";
});
const [showNotificationDialog, setShowNotificationDialog] = useState(() => {
  return sessionStorage.getItem("shallom-notification-dialog-shown") !== "true";
});

useEffect(() => {
  localStorage.setItem(
    "shallom-notification-sound",
    String(soundEnabled)
  );
}, [soundEnabled]);

 useEffect(() => {
  let isInitialLoad = true;
  let knownOrderIds = new Set<string>();

  const fetchOrders = async () => {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .is("archived_at", null)
      .order("created_at", { ascending: false });

    if (error) {
      setError("Unable to load orders. Please try again.");
    } else {
      const fetchedOrders = data || [];

      if (isInitialLoad) {
        knownOrderIds = new Set(
          fetchedOrders.map((order) => order.id)
        );

        isInitialLoad = false;
      } else {
        const newlyReceivedOrders = fetchedOrders.filter(
          (order) => !knownOrderIds.has(order.id)
        );

        if (newlyReceivedOrders.length > 0) {
          setNewOrdersCount((previousCount) =>
            previousCount + newlyReceivedOrders.length
          );
          if (soundEnabled) {
  playNotificationSound();
}

          newlyReceivedOrders.forEach((order) => {
            knownOrderIds.add(order.id);
          });
        }
      }

      setOrders(fetchedOrders);
      setError("");
    }

    setLoading(false);
  };


fetchOrders();
const channel = supabase
  .channel("orders-realtime")
  .on(
    "postgres_changes",
    {
      event: "INSERT",
      schema: "public",
      table: "orders",
    },
    () => {
      fetchOrders();
    }
  )
  .on(
    "postgres_changes",
    {
      event: "UPDATE",
      schema: "public",
      table: "orders",
    },
    () => {
      fetchOrders();
    }
  )
  .subscribe();

return () => {
  supabase.removeChannel(channel);
};
}, [soundEnabled]);

    const updateOrderStatus = async (
    orderId: string,
    newStatus: string
  ) => {
    const { error } = await supabase
      .from("orders")
      .update({ order_status: newStatus })
      .eq("id", orderId);

    if (error) {
      alert("Unable to update order status. Please try again.");
      return;
    }

    setOrders((previousOrders) =>
      previousOrders.map((order) =>
        order.id === orderId
          ? { ...order, order_status: newStatus }
          : order
      )
    );

    alert("Order status updated successfully!");
  };

  const archiveOrder = async (orderId: string) => {
  const confirmed = window.confirm(
    "Are you sure you want to archive this order? You can restore it later."
  );

  if (!confirmed) return;

  const { error } = await supabase
    .from("orders")
    .update({ archived_at: new Date().toISOString() })
    .eq("id", orderId)
    .is("archived_at", null);

  if (error) {
    alert("Unable to archive order. Please try again.");
    console.error("Archive order error:", error);
    return;
  }

  setOrders((previousOrders) =>
    previousOrders.filter((order) => order.id !== orderId)
  );

  alert("Order archived successfully!");
};

  const totalOrders = orders.length;

  const pendingOrders = orders.filter(
    (order) => order.order_status === "pending"
  ).length;

  const processingOrders = orders.filter(
    (order) => order.order_status === "processing"
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.order_status === "delivered"
  ).length;

  return (
    <div className="min-h-screen bg-[#F5F0FA]">
      {showNotificationDialog && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">

    <div className="w-full max-w-md rounded-2xl bg-white p-5 text-center shadow-2xl sm:p-8">

      <div className="mb-5 text-5xl">
        🔔
      </div>

      <h2 className="text-xl font-bold text-[#571C7A] sm:text-2xl">
        New Order Notifications
      </h2>

      <p className="mt-3 text-sm leading-6 text-gray-600 sm:text-base">
        Stay informed whenever a customer places a new order
        on your store.
      </p>

      <p className="mt-4 text-sm font-medium text-gray-700">
        Would you like to enable sound notifications?
      </p>

      <div className="mt-7 space-y-3">

        <button
          onClick={() => {
            setSoundEnabled(true);
            sessionStorage.setItem(
              "shallom-notification-dialog-shown",
              "true"
            );
            setShowNotificationDialog(false);
          }}
          className="w-full rounded-lg bg-[#571C7A] px-5 py-3 font-semibold text-white transition hover:bg-[#8B5BA5]"
        >
          🔔 Enable Notifications
        </button>

        <button
          onClick={() => {
            sessionStorage.setItem(
              "shallom-notification-dialog-shown",
              "true"
            );
            setShowNotificationDialog(false);
          }}
          className="w-full rounded-lg border border-purple-200 px-5 py-3 font-semibold text-[#571C7A] transition hover:bg-purple-50"
        >
          Maybe Later
        </button>

      </div>

    </div>

  </div>
)}

      <header className="bg-[#571C7A] px-4 py-4 text-white sm:px-6 sm:py-5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold">
            Shallom Brand
          </h1>

          <Link
            to="/admin"
            className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-[#571C7A] transition hover:bg-[#E6E6FA] sm:px-5 sm:text-base"
          >
            Back to Dashboard
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
  <div>
    <h2 className="text-2xl font-bold text-[#571C7A] sm:text-3xl">
      Customer Orders
    </h2>

    <p className="mt-2 text-sm leading-6 text-gray-600 sm:text-base sm:leading-7">
      View and manage customer orders.
    </p>
  </div>

  <Link
    to="/admin/archived-orders"
    className="inline-flex items-center justify-center rounded-lg bg-[#571C7A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#8B5BA5]"
  >
    View Archived Orders
  </Link>
</div>


        {newOrdersCount > 0 && (
  <div className="mt-6 flex flex-col gap-4 rounded-xl border border-purple-200 bg-purple-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
    <div>
      <h3 className="font-bold text-[#571C7A]">
        New Orders Received!
      </h3>

      <p className="mt-1 text-sm text-purple-700">
        You have {newOrdersCount} new order
        {newOrdersCount > 1 ? "s" : ""} waiting for attention.
      </p>
    </div>

    <button
      onClick={() => setNewOrdersCount(0)}
      className="w-full rounded-lg bg-[#571C7A] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#8B5BA5] sm:w-auto sm:py-2"
    >
      Dismiss
    </button>
  </div>
)}


      <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-5 lg:grid-cols-4">

  <div className="rounded-xl bg-white p-4 shadow-sm sm:p-6">
    <p className="text-sm font-medium text-gray-500">
      Total Orders
    </p>
    <h3 className="mt-3 text-2xl sm:text-3xl font-bold text-[#571C7A]">
      {totalOrders}
    </h3>
  </div>

  <div className="rounded-xl bg-white p-4 shadow-sm sm:p-6">
    <p className="text-sm font-medium text-gray-500">
      Pending Orders
    </p>
    <h3 className="mt-3 text-2xl sm:text-3xl font-bold text-orange-500">
      {pendingOrders}
    </h3>
  </div>

  <div className="rounded-xl bg-white p-4 shadow-sm sm:p-6">
    <p className="text-sm font-medium text-gray-500">
      Processing Orders
    </p>
    <h3 className="mt-3 text-2xl sm:text-3xl font-bold text-blue-600">
      {processingOrders}
    </h3>
  </div>

  <div className="rounded-xl bg-white p-4 shadow-sm sm:p-6">
    <p className="text-sm font-medium text-gray-500">
      Delivered Orders
    </p>
    <h3 className="mt-3 text-2xl sm:text-3xl font-bold text-green-600">
      {deliveredOrders}
    </h3>
  </div>

</div>

        {loading && (
          <p className="mt-8 text-[#571C7A]">
            Loading orders...
          </p>
        )}

        {error && (
          <p className="mt-8 text-red-600">
            {error}
          </p>
        )}

        {!loading && !error && orders.length === 0 && (
          <div className="mt-8 rounded-xl bg-white p-8 text-center shadow-sm">
            <p className="text-gray-600">
              No customer orders have been received yet.
            </p>
          </div>
        )}

        {!loading && orders.length > 0 && (
          <div className="mt-8 space-y-6">

            {orders.map((order) => (
              <div
                key={order.id}
                className="rounded-xl bg-white p-4 shadow-sm sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">

                  <div>
                    <h3 className="text-lg font-bold text-[#571C7A] sm:text-xl">
                      Order #{order.id.slice(0, 8)}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      {new Date(order.created_at).toLocaleString()}
                    </p>
                  </div>

                  <div className="grid w-full min-w-0 gap-4 sm:grid-cols-2">

  {/* Order Status */}
  <div>
    <label
      htmlFor={`status-${order.id}`}
      className="mb-2 block text-sm font-semibold text-gray-700"
    >
      Order Status
    </label>

    <select
      id={`status-${order.id}`}
      value={order.order_status}
      onChange={(e) =>
        updateOrderStatus(order.id, e.target.value)
      }
      className="w-full min-w-0 rounded-lg border border-purple-200 bg-white px-3 py-3 text-base font-semibold text-[#571C7A] outline-none transition focus:border-[#8B5BA5] focus:ring-2 focus:ring-purple-200"
    >
      <option value="pending">Pending</option>
      <option value="processing">Processing</option>
      <option value="shipped">Shipped</option>
      <option value="delivered">Delivered</option>
      <option value="cancelled">Cancelled</option>
    </select>
  </div>

{/* Payment Status — Read Only */}
<div>
  <label className="mb-2 block text-sm font-semibold text-gray-700">
    Payment Status
  </label>

  <div
    className={`w-full rounded-lg border px-3 py-3 text-base font-semibold ${
      order.payment_status === "paid"
        ? "border-green-200 bg-green-50 text-green-700"
        : order.payment_status === "failed"
        ? "border-red-200 bg-red-50 text-red-700"
        : "border-purple-200 bg-[#F5F0FA] text-[#571C7A]"
    }`}
  >
    {order.payment_status.charAt(0).toUpperCase() +
      order.payment_status.slice(1)}
  </div>

  <p className="mt-1 text-xs text-gray-500">
    Payment status is updated automatically after payment verification.
  </p>
</div>
</div>
</div>

                <div className="mt-6 grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2">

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

                   <p className="mt-1 break-words text-sm text-gray-600">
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

                    {order.order_items.map((item, index) => (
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
        Unit Price: ₦{Number(item.price).toLocaleString("en-NG")}
      </p>
    </div>

    <div className="text-left sm:text-right">
      <p className="text-xs text-gray-500">
        Subtotal
      </p>

      <p className="font-semibold text-[#571C7A]">
        ₦{Number(item.subtotal).toLocaleString("en-NG")}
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
                      ₦{Number(order.total_amount).toLocaleString()}
                    </span>
                  </div>

              {(
  (
    order.order_status === "delivered" &&
    ["paid", "refunded"].includes(order.payment_status)
  ) ||
  (
    order.order_status === "cancelled" &&
    ["pending", "failed", "refunded"].includes(order.payment_status)
  )
) && (
  <div className="mt-5 flex justify-end">
    <button
      type="button"
      onClick={() => archiveOrder(order.id)}
      className="w-full rounded-lg bg-[#571C7A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#8B5BA5] sm:w-auto"
    >
      Archive Order
    </button>
  </div>
)}
                </div>

              </div>
            ))}

          </div>
        )}

      </main>
    </div>
  );
}

export default Orders;