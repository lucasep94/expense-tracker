'use client';

import { useMemo } from 'react';
import { CategoryIcon } from '@/components/icons/CategoryIcon';
import { Expense, BudgetRow, CATEGORY_CONFIG, CATEGORIES } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';

interface CategoryBreakdownProps {
  expenses: Expense[];
  budgets: BudgetRow[];
}

export function CategoryBreakdown({ expenses, budgets }: CategoryBreakdownProps) {
  const rows = useMemo(() => {
    const totalSpend = expenses
      .filter(e => e.type === 'expense')
      .reduce((sum, e) => sum + e.amount, 0);

    return CATEGORIES
      .reduce<{ cat: typeof CATEGORIES[number]; spent: number; budget: typeof budgets[number] | undefined; pctOfTotal: number; pctOfBudget: number | null }[]>((acc, cat) => {
        const spent = expenses
          .filter(e => e.type === 'expense' && e.category === cat)
          .reduce((sum, e) => sum + e.amount, 0);
        const budget = budgets.find(b => b.category === cat);
        if (spent === 0 && !budget) return acc;
        const pctOfTotal = totalSpend > 0 ? (spent / totalSpend) * 100 : 0;
        const pctOfBudget = budget && budget.monthly_limit > 0
          ? (spent / budget.monthly_limit) * 100
          : null;
        acc.push({ cat, spent, budget, pctOfTotal, pctOfBudget });
        return acc;
      }, [])
      .sort((a, b) => b.spent - a.spent);
  }, [expenses, budgets]);

  if (rows.length === 0) {
    return (
      <p className="text-black/40 dark:text-white/40 text-center py-10 text-[13px]">
        Track an expense to see your breakdown
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {rows.map(({ cat, spent, budget, pctOfTotal, pctOfBudget }) => {
        const overBudget = pctOfBudget !== null && pctOfBudget > 100;
        return (
          <div
            key={cat}
            className="rounded-2xl bg-black/5 dark:bg-white/5 border border-black/8 dark:border-white/8 px-4 py-3.5"
          >
            {/* Header row */}
            <div className="flex items-center gap-3 mb-2.5">
              <div className="size-8 rounded-xl bg-black/8 dark:bg-white/8 border border-black/10 dark:border-white/10 flex items-center justify-center flex-shrink-0 text-[#0a0a0a] dark:text-white">
                <CategoryIcon category={cat} className="size-[15px] stroke-[1.5]" />
              </div>
              <span className="flex-1 text-[13px] font-semibold text-[#0a0a0a] dark:text-white">
                {CATEGORY_CONFIG[cat].label}
              </span>
              <div className="text-right">
                <span className="text-[13px] font-semibold tabular-nums text-[#0a0a0a] dark:text-white">
                  {formatCurrency(spent)}
                </span>
                {budget && (
                  <span className="ml-1 text-[11px] text-black/40 dark:text-white/40 tabular-nums">
                    / {formatCurrency(budget.monthly_limit)}
                  </span>
                )}
              </div>
            </div>

            {/* % of total spending bar */}
            <div className="flex items-center gap-2">
              <div className="flex-1 h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#0a0a0a] dark:bg-white transition-all duration-500"
                  style={{ width: `${Math.min(pctOfTotal, 100)}%` }}
                />
              </div>
              <span className="text-[11px] text-black/40 dark:text-white/40 tabular-nums w-9 text-right">
                {pctOfTotal.toFixed(0)}%
              </span>
            </div>

            {/* Budget bar (if budget set) */}
            {pctOfBudget !== null && (
              <div className="flex items-center gap-2 mt-1.5">
                <div className="flex-1 h-1 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                  <div
                    className={[
                      'h-full rounded-full transition-all duration-500',
                      overBudget
                        ? 'bg-red-500/80 dark:bg-red-400/80'
                        : 'bg-emerald-500/70 dark:bg-emerald-400/70',
                    ].join(' ')}
                    style={{ width: `${Math.min(pctOfBudget, 100)}%` }}
                  />
                </div>
                <span className={[
                  'text-[11px] tabular-nums w-9 text-right',
                  overBudget
                    ? 'text-red-500/80 dark:text-red-400/80'
                    : 'text-black/40 dark:text-white/40',
                ].join(' ')}>
                  {pctOfBudget.toFixed(0)}%
                </span>
              </div>
            )}

            {overBudget && (
              <p className="mt-1.5 text-[11px] text-red-500/80 dark:text-red-400/80">
                Over budget by {formatCurrency(spent - (budget?.monthly_limit ?? 0))}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
