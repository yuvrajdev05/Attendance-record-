import { useNotifications } from "@/context/NotificationContext";
import { PageHeader, GlassCard, EmptyState } from "@/components";
import {
  Bell,
  AlertTriangle,
  Info,
  CheckCircle2,
  CheckCheck,
} from "lucide-react";
import { formatDate } from "@/utils";

const iconMap = {
  risk: <AlertTriangle className="h-5 w-5 text-rose-500" />,
  warning: <AlertTriangle className="h-5 w-5 text-amber-500" />,
  info: <Info className="h-5 w-5 text-blue-500" />,
  success: <CheckCircle2 className="h-5 w-5 text-emerald-500" />,
};

export default function NotificationsPage() {
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();

  return (
    <div>
      <PageHeader
        title="Notifications"
        subtitle="Alerts about your attendance status"
        actions={
          unreadCount > 0 ? (
            <button className="btn-ghost" onClick={markAllRead}>
              <CheckCheck className="h-4 w-4" /> Mark all read
            </button>
          ) : undefined
        }
      />

      {notifications.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-12 w-12" />}
          title="No notifications"
          message="You're all caught up. Notifications will appear here when subjects fall below your threshold."
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <GlassCard
              key={n.id}
              animate={false}
              className={`flex items-start gap-4 transition ${
                n.is_read ? "opacity-60" : ""
              }`}
            >
              <div className="mt-0.5">{iconMap[n.type] ?? iconMap.info}</div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-3">
                  <h4 className="font-semibold">{n.title}</h4>
                  <span className="shrink-0 text-xs text-slate-400">
                    {formatDate(n.created_at)}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {n.message}
                </p>
              </div>
              {!n.is_read && (
                <button
                  onClick={() => markRead(n.id)}
                  className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-primary dark:hover:bg-white/10"
                  title="Mark as read"
                >
                  <CheckCheck className="h-4 w-4" />
                </button>
              )}
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}

