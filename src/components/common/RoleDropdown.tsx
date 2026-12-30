import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, Briefcase } from 'lucide-react';

export interface RoleOption<T extends string> {
  value: T;
  label: string;
  icon: React.FC<{ className?: string }>;
}

interface RoleDropdownProps<T extends string> {
  label: string;
  value: T;
  options: RoleOption<T>[];
  onChange: (value: T) => void;
  required?: boolean;
}

export function RoleDropdown<T extends string>({
  label,
  value,
  options,
  onChange,
  required = false,
}: RoleDropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const selected = options.find((o) => o.value === value) || options[0];
  const SelectedIcon = selected.icon;

  return (
    <div ref={ref} className="relative">
      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-800">
        <span className="flex h-5 w-5 items-center justify-center rounded-md bg-emerald-100 text-forest-800">
          <Briefcase className="h-3 w-3" />
        </span>
        <span>{label}</span>
        {required && <span className="text-red-500">*</span>}
      </label>

      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className={`flex w-full items-center justify-between rounded-2xl border-2 bg-white px-4 py-3 text-left text-sm font-medium text-slate-850 transition-all ${
          open
            ? 'border-forest-500 ring-4 ring-forest-500/15'
            : 'border-forest-500/75 hover:border-forest-600'
        }`}
      >
        <span className="flex items-center gap-3 truncate">
          <SelectedIcon className="h-4.5 w-4.5 shrink-0 text-forest-800" />
          <span className="truncate">{selected.label}</span>
        </span>
        <ChevronDown
          className={`h-4.5 w-4.5 shrink-0 text-slate-600 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 z-50 mt-2 overflow-hidden rounded-2xl border border-emerald-100 bg-white p-1.5 shadow-2xl">
          {options.map((opt) => {
            const Icon = opt.icon;
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm transition-colors ${
                  isSelected
                    ? 'bg-emerald-100/80 font-semibold text-forest-950'
                    : 'font-medium text-slate-700 hover:bg-emerald-50/70'
                }`}
              >
                <span className="flex items-center gap-3 truncate">
                  <Icon className="h-4.5 w-4.5 shrink-0 text-forest-800" />
                  <span className="truncate">{opt.label}</span>
                </span>
                {isSelected && (
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-forest-800 text-white">
                    <Check className="h-3 w-3 stroke-[3]" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
