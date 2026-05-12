'use client';

import { type LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export function EmptyState({ icon: Icon, title, subtitle, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div className="w-14 h-14 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/8 dark:border-white/8 flex items-center justify-center mb-4">
        <Icon size={24} className="text-black/20 dark:text-white/20" strokeWidth={1.5} />
      </div>
      <p className="text-[15px] font-semibold text-[#0a0a0a] dark:text-white tracking-tight mb-1">
        {title}
      </p>
      {subtitle && (
        <p className="text-[13px] text-black/40 dark:text-white/40 max-w-[220px] leading-snug">
          {subtitle}
        </p>
      )}
      {action && (
        <button
          onClick={action.onClick}
          className="mt-5 px-5 py-2 rounded-full bg-[#0a0a0a] dark:bg-white text-white dark:text-[#0a0a0a] text-[13px] font-semibold transition-opacity hover:opacity-80"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
