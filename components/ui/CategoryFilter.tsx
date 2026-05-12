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
      <div className="flex gap-2 pb-1 w-max">
        {categories.map((category) => {
          const isSelected = selectedCategory === category;
          const label = category === 'all' ? 'All' : CATEGORY_CONFIG[category].label;

          return (
            <button
              key={category}
              onClick={() => onSelectCategory(category)}
              className={cn(
                'whitespace-nowrap rounded-full px-4 py-1.5 text-sm transition-colors border',
                isSelected
                  ? 'bg-[#0a0a0a] text-white border-transparent dark:bg-white/90 dark:text-[#0a0a0a] font-semibold'
                  : 'bg-black/5 dark:bg-white/5 border-black/10 dark:border-white/10 text-black/50 dark:text-white/50 hover:bg-black/8 dark:hover:bg-white/8'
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
