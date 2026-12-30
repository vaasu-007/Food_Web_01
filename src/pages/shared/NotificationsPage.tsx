import React from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const NotificationsPage: React.FC = () => {
  const { notifications, currentUser, markNotificationRead, markAllNotificationsRead } = useApp();

  const visible = notifications.filter(
    (n) => n.roleTarget === 'all' || !currentUser || n.roleTarget === currentUser.role
  );

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-forest-950">Notification Center</h1>
          <p className="text-xs text-slate-500">
            Stay updated on expiry alerts, donation requests, and pickup confirmations.
          </p>
        </div>
        <button
          type="button"
          onClick={markAllNotificationsRead}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2DDD2] bg-white px-3.5 py-2 text-xs font-semibold text-forest-800 hover:bg-cream-100"
        >
          <CheckCheck className="h-4 w-4" />
          Mark All Read
        </button>
      </div>

      <div className="divide-y divide-cream-200 overflow-hidden rounded-2xl border border-[#E7E2D8] bg-white shadow-soft">
        {visible.map((n) => (
          <div
            key={n.id}
            onClick={() => markNotificationRead(n.id)}
            className={`flex cursor-pointer items-start gap-3.5 p-4 transition hover:bg-cream-50 ${
              n.read ? 'opacity-75' : 'bg-forest-50/40'
            }`}
          >
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-forest-100 text-forest-800">
              <Bell className="h-4 w-4" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-slate-850">{n.title}</p>
                <span className="text-[11px] text-slate-400">{n.timestamp}</span>
              </div>
              <p className="mt-0.5 text-xs text-slate-600">{n.message}</p>
            </div>
            {!n.read && <span className="mt-2 h-2 w-2 rounded-full bg-forest-600" />}
          </div>
        ))}
      </div>
    </div>
  );
};
