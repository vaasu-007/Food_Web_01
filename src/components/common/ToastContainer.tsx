import React from 'react';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  const iconMap = {
    success: <CheckCircle2 className="h-5 w-5 text-forest-600" />,
    error: <AlertCircle className="h-5 w-5 text-red-600" />,
    warning: <AlertTriangle className="h-5 w-5 text-amber-600" />,
    info: <Info className="h-5 w-5 text-sky-600" />,
  };

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex max-w-sm flex-col gap-2.5">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="flex items-start gap-3 rounded-2xl border border-[#E2DDD2] bg-white p-4 shadow-xl transition-all"
        >
          <div className="mt-0.5 shrink-0">{iconMap[toast.variant]}</div>
          <div className="flex-1 text-sm">
            <p className="font-semibold text-slate-850">{toast.title}</p>
            {toast.description && (
              <p className="mt-0.5 text-xs text-slate-500">{toast.description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            className="rounded-lg p-1 text-slate-400 hover:bg-cream-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
