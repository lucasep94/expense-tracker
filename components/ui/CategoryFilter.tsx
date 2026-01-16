'use client';

import { cn } from '@/lib/utils';
import { ExpenseCategory, CATEGORY_CONFIG } from '@/lib/types';

interface CategoryFilterProps {
  selectedCategory: ExpenseCategory | 'all';
  onSelectCategory: (category: ExpenseCategory | 'all') => void;
}

const categories: (ExpenseCategory | 'all')[] = ['all', 'food', 'transport', 'bills'];

export function CategoryFilter({ selectedCategory, onSelectCategory }: CategoryFilterProps) {
  return (
    <div className="px-5 mb-6 animate-fade-in stagger-1">
      <div className="flex gap-2 overflow-x-auto pb-2 -mx-5 px-5 scrollbar-hide">
        {categories.map((category) => {
          const isSelected = selectedCategory === category;
          const label = category === 'all' ? 'All' : CATEGORY_CONFIG[category].label;
          
          return (
            <button
              key={category}
              onClick={() => onSelectCategory(category)}
              className={cn(
                'px-5 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200',
                isSelected
                  ? 'bg-text-primary text-bg-base shadow-lg'
                  : 'bg-bg-elevated text-text-secondary hover:bg-bg-input hover:text-text-primary'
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
