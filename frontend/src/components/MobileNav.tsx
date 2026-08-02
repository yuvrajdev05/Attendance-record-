import { NavLink } from "react-router-dom";
import { useNotifications } from "@/context/NotificationContext";
import {
  LayoutDashboard,
  BookOpen,
  CalendarCheck,
  FileText,
  Bell,
  Settings,
} from "lucide-react";

const tabs = [
  { to: "/dashboard", label: "Home", icon: LayoutDashboard },
  { to: "/subjects", label: "Subjects", icon: BookOpen },
  { to: "/attendance", label: "Log", icon: CalendarCheck },
  { to: "/reports", label: "Reports", icon: FileText },
  { to: "/notifications", label: "Alerts", icon: Bell, badge: true },
  { to: "/settings", label: "Settings", icon: Settings },
];

export default function MobileNav() {
  const { unreadCount } = useNotifications();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/30 bg-white/80 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/80 md:hidden">
      <div className="mx-auto flex max-w-md items-center justify-around px-1 pb-[env(safe-area-inset-bottom)]">
        {tabs.map(({ to, label, icon: Icon, badge }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `relative flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium transition ${
                isActive
                  ? "text-primary"
                  : "text-slate-500 dark:text-slate-400"
              }`
            }
          >
            <span className="relative">
              <Icon className="h-5 w-5" />
              {badge && unreadCount > 0 && (
                <span className="absolute -right-1.5 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[9px] font-bold text-white">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </span>
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

