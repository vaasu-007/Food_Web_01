import React from 'react';
import { Loader2 } from 'lucide-react';

export const LoadingSpinner: React.FC<{ label?: string }> = ({ label = 'Loading...' }) => (
  <div className="flex flex-col items-center justify-center gap-3 py-12 text-slate-500">
    <Loader2 className="h-8 w-8 animate-spin text-forest-700" />
    <p className="text-sm font-medium">{label}</p>
  </div>
);
