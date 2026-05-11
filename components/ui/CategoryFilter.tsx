'use client';

import { cn } from '@/lib/utils';
import { ExpenseCategory, CATEGORY_CONFIG } from '@/lib/types';

interface CategoryFilterProps {
  selectedCategory: ExpenseCategory | 'all';
  onSelectCategory: (category: ExpenseCategory | 'all') => void;
}

const categories: (ExpenseCategory | 'all')[] = ['all', 'food', 'transport', 'bills', 'shopping', 'entertainment', 'health', 'other'];

export function CategoryFilter({ selectedCategory, onSelectCategory }: CategoryFilterProps) {
  return (
    <div className="overflow-x-auto scrollbar-hide">
      <div className="flex gap-[6px] pb-1" style={{ width: 'max-content' }}>
        {categories.map((category) => {
          const isSelected = selectedCategory === category;
          const label = category === 'all' ? 'All' : CATEGORY_CONFIG[category].label;

          return (
            <button
              key={category}
              onClick={() => onSelectCategory(category)}
              className={cn(
                'px-3 py-[5px] rounded-2xl text-[12px] font-medium whitespace-nowrap transition-all duration-[120ms]',
                isSelected
                  ? 'bg-[var(--color-ink)] text-[var(--color-paper)] border border-transparent'
                  : 'bg-transparent text-[var(--color-body)] border border-[var(--color-rule)]'
              )}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
