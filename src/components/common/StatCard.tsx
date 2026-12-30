import React from 'react';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: string;
  trendPositive?: boolean;
  accent?: 'green' | 'amber' | 'red' | 'emerald' | 'teal';
  onClick?: () => void;
}

const ACCENT_CLASSES = {
  green: 'bg-forest-50 text-forest-800 border-forest-200',
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  amber: 'bg-amber-50 text-amber-700 border-amber-200',
  red: 'bg-red-50 text-red-700 border-red-200',
  teal: 'bg-teal-50 text-teal-700 border-teal-200',
};

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendPositive = true,
  accent = 'green',
  onClick,
}) => {
  return (
    <div
      onClick={onClick}
      className={`group relative overflow-hidden rounded-2xl border border-[#E7E2D8] bg-white p-5 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</p>
          <p className="mt-2 font-display text-2xl font-bold text-slate-850">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
        </div>
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${ACCENT_CLASSES[accent]}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>

      {trend && (
        <div className="mt-3 flex items-center gap-1.5 border-t border-cream-200 pt-2.5 text-xs font-medium">
          {trendPositive ? (
            <TrendingUp className="h-3.5 w-3.5 text-forest-600" />
          ) : (
            <TrendingDown className="h-3.5 w-3.5 text-amber-600" />
          )}
          <span className={trendPositive ? 'text-forest-700' : 'text-amber-700'}>{trend}</span>
        </div>
      )}
    </div>
  );
};
