import React from 'react';
import { Bell, CheckCheck, AlertTriangle, HeartHandshake, PackageCheck, Info } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';

interface NotificationPanelProps {
  onClose?: () => void;
}

export const NotificationPanel: React.FC<NotificationPanelProps> = ({ onClose }) => {
  const { notifications, currentUser, markNotificationRead, markAllNotificationsRead } = useApp();
  const navigate = useNavigate();

  const visible = notifications.filter(
    (n) => n.roleTarget === 'all' || !currentUser || n.roleTarget === currentUser.role
  );

  const iconForType = (type: string) => {
    switch (type) {
      case 'expiry':
        return <AlertTriangle className="h-4 w-4 text-amber-600" />;
      case 'request':
      case 'donation':
        return <HeartHandshake className="h-4 w-4 text-forest-700" />;
      case 'approval':
      case 'collection':
        return <PackageCheck className="h-4 w-4 text-emerald-600" />;
      default:
        return <Info className="h-4 w-4 text-sky-600" />;
    }
  };

  return (
    <div className="w-full max-w-sm rounded-2xl border border-[#E7E2D8] bg-white shadow-xl">
      <div className="flex items-center justify-between border-b border-cream-200 px-4 py-3">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-forest-800" />
          <h4 className="font-display text-sm font-semibold text-slate-850">Notifications</h4>
        </div>
        <button
          type="button"
          onClick={markAllNotificationsRead}
          className="inline-flex items-center gap-1 text-xs font-medium text-forest-700 hover:text-forest-900"
        >
          <CheckCheck className="h-3.5 w-3.5" />
          Mark all read
        </button>
      </div>
      <div className="max-h-80 divide-y divide-cream-200/70 overflow-y-auto scrollbar-thin">
        {visible.length === 0 ? (
          <p className="px-4 py-8 text-center text-xs text-slate-500">You are all caught up!</p>
        ) : (
          visible.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                markNotificationRead(item.id);
                if (item.link) navigate(item.link);
                onClose?.();
              }}
              className={`flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-cream-50 ${
                item.read ? 'opacity-75' : 'bg-forest-50/40'
              }`}
            >
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-cream-100">
                {iconForType(item.type)}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-850">{item.title}</p>
                  {!item.read && <span className="h-2 w-2 rounded-full bg-forest-500" />}
                </div>
                <p className="mt-0.5 text-xs text-slate-600 line-clamp-2">{item.message}</p>
                <p className="mt-1 text-[11px] text-slate-400">{item.timestamp}</p>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
};
