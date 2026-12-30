import React from 'react';
import { Leaf } from 'lucide-react';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  showTagline?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'dark',
  showTagline = false,
}) => {
  const isLight = variant === 'light';
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`relative flex h-10 w-10 items-center justify-center rounded-xl shadow-sm ${
          isLight
            ? 'bg-white/15 text-forest-300 ring-1 ring-white/25'
            : 'bg-forest-800 text-white'
        }`}
      >
        <Leaf className="h-5 w-5" />
        <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-forest-500 ring-2 ring-white" />
      </div>
      <div className="leading-tight">
        <div
          className={`font-display text-lg font-bold tracking-tight ${
            isLight ? 'text-white' : 'text-forest-900'
          }`}
        >
          Food<span className={isLight ? 'text-forest-300' : 'text-forest-600'}>Web</span>
        </div>
        {showTagline && (
          <p
            className={`text-[11px] font-medium ${
              isLight ? 'text-forest-200/90' : 'text-slate-500'
            }`}
          >
            Smart Food. Less Waste. More Sharing.
          </p>
        )}
      </div>
    </div>
  );
};
