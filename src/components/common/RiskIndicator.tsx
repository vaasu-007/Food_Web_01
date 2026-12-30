import React from 'react';
import { RiskLevel } from '../../types';

interface RiskIndicatorProps {
  level: RiskLevel;
  daysLeft?: number;
}

export const RiskIndicator: React.FC<RiskIndicatorProps> = ({ level, daysLeft }) => {
  const config = {
    Low: {
      bar: 'bg-forest-500 w-1/3',
      text: 'text-forest-700',
      label: 'Low Risk',
    },
    Medium: {
      bar: 'bg-amber-500 w-2/3',
      text: 'text-amber-700',
      label: 'Medium Risk',
    },
    High: {
      bar: 'bg-red-500 w-full',
      text: 'text-red-700',
      label: 'High Risk',
    },
  }[level];

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs font-semibold">
        <span className={config.text}>{config.label}</span>
        {daysLeft !== undefined && (
          <span className="text-slate-500">
            {daysLeft <= 0 ? 'Expires today' : `${daysLeft}d left`}
          </span>
        )}
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-cream-200">
        <div className={`h-full rounded-full transition-all ${config.bar}`} />
      </div>
    </div>
  );
};
