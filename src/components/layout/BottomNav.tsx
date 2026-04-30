import { NavLink } from "react-router-dom";
import { LayoutDashboard, BarChart2, Users, FileText, Bot, Activity } from "lucide-react";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/analytics", label: "Analytics", icon: BarChart2, end: false },
  { to: "/workers", label: "Workers", icon: Users, end: false },
  { to: "/documents", label: "Docs", icon: FileText, end: false },
  { to: "/ai", label: "AI", icon: Bot, end: false },
  { to: "/ai-ops", label: "AI Ops", icon: Activity, end: false },
];

export default function BottomNav() {
  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 flex z-10 overflow-x-auto">
      {navItems.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            [
              "flex-1 min-w-[52px] flex flex-col items-center justify-center py-2 gap-0.5 text-xs font-medium transition-colors",
              isActive
                ? "text-[var(--color-brand-dark)] dark:text-[var(--color-brand)]"
                : "text-gray-500 dark:text-gray-400",
            ].join(" ")
          }
        >
          {({ isActive }) => (
            <>
              <Icon size={20} aria-hidden="true" strokeWidth={isActive ? 2.5 : 2} />
              {label}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
