import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  ShoppingCart,
  PlusCircle,
  Package,
  Warehouse,
  BarChart3,
  LogOut,
} from "lucide-react";

interface AdminSidebarProps {
  onLogout: () => void | Promise<void>;
}

function AdminSidebar({ onLogout }: AdminSidebarProps) {
  const menuItems = [
    {
      name: "Dashboard",
      path: "/admin",
      icon: LayoutDashboard,
    },
    {
      name: "Customer Orders",
      path: "/admin/orders",
      icon: ShoppingCart,
    },
    {
      name: "Add Product",
      path: "/admin/add-product",
      icon: PlusCircle,
    },
    {
      name: "Manage Products",
      path: "/admin/products",
      icon: Package,
    },
    {
      name: "Inventory",
      path: "/admin/inventory",
      icon: Warehouse,
    },
    {
      name: "Website Analytics",
      path: "/admin/analytics",
      icon: BarChart3,
    },
  ];

  return (
    <aside className="w-full border-r border-purple-100 bg-white md:min-h-screen md:w-64">
      <div className="border-b border-purple-100 px-6 py-6">
        <h2 className="text-2xl font-bold text-[#571C7A]">
          The Shallom
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Administration Panel
        </p>
      </div>

      <nav className="flex flex-wrap gap-2 p-4 md:flex-col">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/admin"}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-[#571C7A] text-white"
                    : "text-gray-600 hover:bg-purple-50 hover:text-[#571C7A]"
                }`
              }
            >
              <Icon size={20} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}

        <button
          onClick={onLogout}
          className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50"
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </nav>
    </aside>
  );
}

export default AdminSidebar;