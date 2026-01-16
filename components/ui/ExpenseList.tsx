'use client';

import { ExpenseCard } from './ExpenseCard';
import { Expense, ExpenseCategory } from '@/lib/types';
import { cn } from '@/lib/utils';

interface ExpenseListProps {
  expenses: Expense[];
  filter: ExpenseCategory | 'all';
  onViewAll?: () => void;
  onExpenseClick?: (expense: Expense) => void;
}

export function ExpenseList({ 
  expenses, 
  filter, 
  onViewAll,
  onExpenseClick 
}: ExpenseListProps) {
  const filteredExpenses = filter === 'all' 
    ? expenses 
    : expenses.filter(e => e.category === filter);

  return (
    <section className="px-5 animate-fade-in stagger-2">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-text-primary">
          Latest Expenses
        </h2>
        <button 
          onClick={onViewAll}
          className="text-primary-light text-sm font-medium hover:text-primary transition-colors"
        >
          View All
        </button>
      </div>
      
      {/* Expense Cards */}
      <div className="space-y-3 pb-28">
        {filteredExpenses.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-text-muted">No expenses found</p>
          </div>
        ) : (
          filteredExpenses.map((expense, index) => (
            <ExpenseCard
              key={expense.id}
              {...expense}
              isRecurring={expense.is_recurring}
              onClick={() => onExpenseClick?.(expense)}
              className={cn(
                'opacity-0 animate-slide-up',
                `stagger-${Math.min(index + 1, 6)}`
              )}
            />
          ))
        )}
      </div>
    </section>
  );
}
