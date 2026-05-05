'use client';

import { CategoryIcon } from '@/components/icons/CategoryIcon';
import { ExpenseCategory, ExpenseType, CATEGORY_CONFIG, getSignedAmount } from '@/lib/types';
import { formatCurrency, formatDate, cn } from '@/lib/utils';

interface ExpenseCardProps {
  id: string;
  description: string;
  amount: number;
  category: ExpenseCategory;
  date: string;
  type?: ExpenseType | null;
  isRecurring?: boolean | null;
  onClick?: () => void;
  className?: string;
}

const categoryBgColors: Record<ExpenseCategory, string> = {
  food: 'bg-category-food/20',
  transport: 'bg-category-transport/20',
  bills: 'bg-category-bills/20',
  shopping: 'bg-category-shopping/20',
  entertainment: 'bg-category-entertainment/20',
  health: 'bg-category-health/20',
  other: 'bg-category-other/20',
};

const categoryIconColors: Record<ExpenseCategory, string> = {
  food: 'text-category-food',
  transport: 'text-category-transport',
  bills: 'text-category-bills',
  shopping: 'text-category-shopping',
  entertainment: 'text-category-entertainment',
  health: 'text-category-health',
  other: 'text-category-other',
};

const categoryBorderColors: Record<ExpenseCategory, string> = {
  food: 'border-category-food/40',
  transport: 'border-category-transport/40',
  bills: 'border-category-bills/40',
  shopping: 'border-category-shopping/40',
  entertainment: 'border-category-entertainment/40',
  health: 'border-category-health/40',
  other: 'border-category-other/40',
};

export function ExpenseCard({
  description,
  amount,
  category,
  date,
  type,
  isRecurring,
  onClick,
  className,
}: ExpenseCardProps) {
  const config = CATEGORY_CONFIG[category];
  const signedAmount = getSignedAmount(amount, type);
  
  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full flex items-center gap-4 p-4 bg-bg-card rounded-2xl',
        'hover:bg-bg-elevated transition-all duration-200',
        'active:scale-[0.98] cursor-pointer text-left',
        className
      )}
    >
      {/* Category Icon */}
      <div 
        className={cn(
          'w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0',
          categoryBgColors[category]
        )}
      >
        <CategoryIcon 
          category={category} 
          className={cn('w-6 h-6', categoryIconColors[category])} 
        />
      </div>
      
      {/* Details */}
      <div className="flex-1 min-w-0">
        <h3 className="text-text-primary font-semibold text-base truncate">
          {description}
        </h3>
        <p className="text-text-secondary text-sm mt-0.5">
          {formatDate(date)}
          {isRecurring && ', Auto-pay'}
        </p>
      </div>
      
      {/* Amount & Category */}
      <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
        <span className="text-text-primary font-bold text-base">
          {signedAmount < 0 ? '-' : '+'}{formatCurrency(Math.abs(signedAmount))}
        </span>
        <span 
          className={cn(
            'px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide border',
            categoryBgColors[category],
            categoryIconColors[category],
            categoryBorderColors[category]
          )}
        >
          {config.label}
        </span>
      </div>
    </button>
  );
}
