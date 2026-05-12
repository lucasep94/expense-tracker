'use client';

import { useMemo } from 'react';
import { ExpenseRow } from '@/lib/supabase/database.types';
import { formatCurrency } from '@/lib/utils';

interface MonthlyTrendChartProps {
  expenses: ExpenseRow[];
  onMonthSelect?: (year: number, month: number) => void;
  selectedYear: number;
  selectedMonth: number;
}

export function MonthlyTrendChart({ expenses, onMonthSelect, selectedYear, selectedMonth }: MonthlyTrendChartProps) {
  const months = useMemo(() => {
    const result: { year: number; month: number; label: string; total: number }[] = [];
    const now = new Date();

    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const y = d.getFullYear();
      const m = d.getMonth();

      const total = expenses
        .filter(e => {
          const ed = new Date(e.date);
          return e.type === 'expense' && ed.getFullYear() === y && ed.getMonth() === m;
        })
        .reduce((sum, e) => sum + e.amount, 0);

      result.push({
        year: y,
        month: m,
        label: d.toLocaleDateString('en-US', { month: 'short' }),
        total,
      });
    }
    return result;
  }, [expenses]);

  const maxTotal = Math.max(...months.map(m => m.total), 1);
  const chartHeight = 80;
  const barWidth = 24;
  const gap = 6;
  const totalWidth = months.length * (barWidth + gap) - gap;

  return (
    <div className="rounded-2xl bg-black/5 dark:bg-white/5 border border-black/8 dark:border-white/8 px-4 pt-4 pb-3">
      <p className="text-[11px] tracking-widest uppercase text-black/30 dark:text-white/30 mb-4 font-medium">
        Monthly spending
      </p>

      <div className="overflow-x-auto">
        <svg
          width={totalWidth}
          height={chartHeight + 24}
          aria-label="Monthly spending chart"
          className="block overflow-visible"
        >
          {months.map((m, i) => {
            const x = i * (barWidth + gap);
            const barH = m.total === 0 ? 2 : Math.max(4, (m.total / maxTotal) * chartHeight);
            const y = chartHeight - barH;
            const isSelected = m.year === selectedYear && m.month === selectedMonth;

            return (
              <g key={`${m.year}-${m.month}`} style={{ cursor: onMonthSelect ? 'pointer' : 'default' }}>
                {/* Invisible hit area */}
                <rect
                  x={x}
                  y={0}
                  width={barWidth}
                  height={chartHeight + 24}
                  fill="transparent"
                  onClick={() => onMonthSelect?.(m.year, m.month)}
                />
                {/* Bar */}
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barH}
                  rx={6}
                  className={
                    isSelected
                      ? 'fill-[#0a0a0a] dark:fill-white'
                      : 'fill-black/15 dark:fill-white/15'
                  }
                  onClick={() => onMonthSelect?.(m.year, m.month)}
                />
                {/* Month label */}
                <text
                  x={x + barWidth / 2}
                  y={chartHeight + 16}
                  textAnchor="middle"
                  fontSize={10}
                  fontWeight={isSelected ? 600 : 400}
                  className={
                    isSelected
                      ? 'fill-[#0a0a0a] dark:fill-white'
                      : 'fill-black/30 dark:fill-white/30'
                  }
                >
                  {m.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected month total */}
      {(() => {
        const sel = months.find(m => m.year === selectedYear && m.month === selectedMonth);
        return sel ? (
          <p className="mt-3 text-[13px] text-black/40 dark:text-white/40" suppressHydrationWarning>
            <span className="text-[#0a0a0a] dark:text-white font-semibold">{formatCurrency(sel.total)}</span>
            {' '}spent in {new Date(sel.year, sel.month, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </p>
        ) : null;
      })()}
    </div>
  );
}
