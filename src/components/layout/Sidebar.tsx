import { NavLink } from "react-router-dom";
import { LayoutDashboard, BarChart2, Users, FileText, Bot, Activity } from "lucide-react";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/analytics", label: "Analytics", icon: BarChart2, end: false },
  { to: "/workers", label: "Workers", icon: Users, end: false },
  { to: "/documents", label: "Documents", icon: FileText, end: false },
  { to: "/ai", label: "AI Jobs", icon: Bot, end: false },
  { to: "/ai-ops", label: "AI Ops", icon: Activity, end: false },
];

export default function Sidebar() {
  return (
    <aside className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:w-60 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800">
      <div className="flex items-center gap-2 h-16 px-6 border-b border-gray-200 dark:border-gray-800 shrink-0">
        <span className="w-7 h-7 rounded-lg bg-[var(--color-brand)] flex items-center justify-center text-white text-xs font-bold">
          JQ
        </span>
        <span className="font-semibold text-gray-900 dark:text-gray-100">
          Job Queue
        </span>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              [
                "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                isActive
                  ? "bg-[var(--color-brand-light)] text-[var(--color-brand-dark)] dark:bg-gray-800 dark:text-[var(--color-brand)]"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100",
              ].join(" ")
            }
          >
            <Icon size={18} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
