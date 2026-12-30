import React from 'react';

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md';
}

const STATUS_STYLE_MAP: Record<string, string> = {
  Optimal: 'bg-forest-100 text-forest-800 border-forest-200',
  Low: 'bg-forest-100 text-forest-800 border-forest-200',
  Available: 'bg-forest-100 text-forest-800 border-forest-200',
  Approved: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Completed: 'bg-teal-100 text-teal-800 border-teal-200',
  verified: 'bg-forest-100 text-forest-800 border-forest-200',
  Eligible: 'bg-forest-100 text-forest-800 border-forest-200',
  'No Purchase Needed': 'bg-forest-100 text-forest-800 border-forest-200',

  'Expiring Soon': 'bg-amber-100 text-amber-800 border-amber-200',
  Medium: 'bg-amber-100 text-amber-800 border-amber-200',
  Pending: 'bg-amber-100 text-amber-800 border-amber-200',
  pending: 'bg-amber-100 text-amber-800 border-amber-200',
  Requested: 'bg-sky-100 text-sky-800 border-sky-200',
  Normal: 'bg-sky-100 text-sky-800 border-sky-200',

  'High Risk': 'bg-red-100 text-red-800 border-red-200',
  High: 'bg-red-100 text-red-800 border-red-200',
  Urgent: 'bg-red-100 text-red-800 border-red-200',
  Rejected: 'bg-red-100 text-red-800 border-red-200',
  suspended: 'bg-red-100 text-red-800 border-red-200',
  Expired: 'bg-slate-200 text-slate-700 border-slate-300',
  'Out of Stock': 'bg-slate-200 text-slate-700 border-slate-300',
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'sm' }) => {
  const style =
    STATUS_STYLE_MAP[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  const sizeClass = size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold capitalize ${sizeClass} ${style}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      {status}
    </span>
  );
};
