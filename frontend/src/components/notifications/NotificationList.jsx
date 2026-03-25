import { Link } from "react-router-dom";
import Card from "../common/Card";

const formatCreatedAt = (value) => {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
};

export default function NotificationList({
  items,
  onMarkRead,
  onMarkAllRead,
  isMarkingId = "",
  isMarkingAll = false
}) {
  if (!items.length) {
    return (
      <Card>
        <h2 className="text-xl font-semibold text-white">Notifications</h2>
        <p className="mt-3 text-sm text-slate-400">No notifications yet.</p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white">Notifications</h2>
            <p className="mt-2 text-sm text-slate-400">
              Important product and recruiter activity updates show up here.
            </p>
          </div>
          <button
            type="button"
            onClick={onMarkAllRead}
            disabled={isMarkingAll}
            className="rounded-2xl border border-slate-700 px-4 py-2 text-sm text-slate-200 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isMarkingAll ? "Marking..." : "Mark all as read"}
          </button>
        </div>
      </Card>
      {items.map((item) => (
        <Card key={item.id}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-medium text-white">{item.title}</p>
              <p className="mt-1 text-sm text-slate-400">{item.message}</p>
              {item.createdAt ? (
                <p className="mt-3 text-xs uppercase tracking-[0.18em] text-slate-500">
                  {formatCreatedAt(item.createdAt)}
                </p>
              ) : null}
            </div>
            <div className="flex shrink-0 flex-col items-end gap-3">
              {!item.read ? (
                <span className="rounded-full bg-accent-500/10 px-3 py-1 text-xs text-accent-300">New</span>
              ) : (
                <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-slate-400">Read</span>
              )}
              {item.actionHref ? (
                <Link to={item.actionHref} className="text-xs text-accent-200 transition hover:text-accent-100">
                  {item.actionLabel || "Open"}
                </Link>
              ) : null}
              {!item.read ? (
                <button
                  type="button"
                  onClick={() => onMarkRead?.(item.id)}
                  disabled={isMarkingId === item.id}
                  className="text-xs text-slate-300 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isMarkingId === item.id ? "Updating..." : "Mark as read"}
                </button>
              ) : null}
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
