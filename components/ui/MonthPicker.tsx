'use client';

import { useMemo, useRef, useEffect } from 'react';
import { m, AnimatePresence } from 'framer-motion';
import { type Expense, getSignedAmount } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';

interface SelectedMonth {
  year: number;
  month: number;
}

interface MonthPickerProps {
  isOpen: boolean;
  onClose: () => void;
  selectedMonth: SelectedMonth;
  onSelect: (month: SelectedMonth) => void;
  expenses: Expense[];
}

export function MonthPicker({ isOpen, onClose, selectedMonth, onSelect, expenses }: MonthPickerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => { onCloseRef.current = onClose; });

  const months = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 12 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = d.getFullYear();
      const month = d.getMonth();
      const total = expenses
        .filter(e => {
          const ed = new Date(e.date);
          return ed.getMonth() === month && ed.getFullYear() === year;
        })
        .reduce((sum, e) => sum + getSignedAmount(e.amount, e.type), 0);
      return {
        year,
        month,
        label: d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
        total,
      };
    });
  }, [expenses]);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onCloseRef.current();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <m.div
          ref={ref}
          initial={{ opacity: 0, scale: 0.95, y: -6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -6 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          className="absolute top-2 right-[22px] z-50 w-64 rounded-2xl bg-[#f0f0f0] dark:bg-[#1a1a1a] border border-black/10 dark:border-white/10 shadow-2xl overflow-hidden"
        >
          {months.map((entry) => {
            const isSelected = entry.year === selectedMonth.year && entry.month === selectedMonth.month;
            return (
              <button
                key={`${entry.year}-${entry.month}`}
                onClick={() => { onSelect({ year: entry.year, month: entry.month }); onClose(); }}
                className={[
                  'w-full flex items-center justify-between px-4 py-3 text-left transition-colors border-b border-black/5 dark:border-white/5 last:border-0',
                  isSelected
                    ? 'bg-black/8 dark:bg-white/8'
                    : 'hover:bg-black/5 dark:hover:bg-white/5',
                ].join(' ')}
              >
                <span className={[
                  'text-[13px]',
                  isSelected
                    ? 'font-semibold text-[#0a0a0a] dark:text-white'
                    : 'text-black/60 dark:text-white/60',
                ].join(' ')}>
                  {entry.label}
                </span>
                <span className={[
                  'text-[12px] tabular-nums font-medium',
                  entry.total === 0
                    ? 'text-black/30 dark:text-white/30'
                    : entry.total < 0
                      ? 'text-red-500/80 dark:text-red-400/80'
                      : 'text-emerald-600/80 dark:text-emerald-400/80',
                ].join(' ')}>
                  {entry.total === 0 ? '—' : formatCurrency(Math.abs(entry.total))}
                </span>
              </button>
            );
          })}
        </m.div>
      )}
    </AnimatePresence>
  );
}
