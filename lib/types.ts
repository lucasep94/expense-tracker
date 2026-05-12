import {
  ExpenseRow,
  ExpenseCategory,
  BudgetRow,
} from './supabase/database.types';

// Re-export from database types
export type { ExpenseCategory, BudgetRow };
export type ExpenseType = 'expense' | 'income';

// Use the database row type as the main Expense type
export type Expense = ExpenseRow;

// For inserting new expenses (without user_id, that's added by the hook)
export interface ExpenseInsert {
  description: string;
  amount: number;
  category: ExpenseCategory;
  date: string;
  type: ExpenseType;
  is_recurring?: boolean;
}

export function getSignedAmount(amount: number, type?: ExpenseType | null): number {
  const absoluteAmount = Math.abs(amount);

  if (type === 'expense') {
    return -absoluteAmount;
  }

  if (type === 'income') {
    return absoluteAmount;
  }

  // Backward compatibility for older rows without a type.
  return amount;
}

export interface MonthlyStats {
  total: number;
  percentageChange: number;
  byCategory: Record<ExpenseCategory, number>;
}

export interface User {
  id: string;
  email: string;
  created_at: string;
}

export const CATEGORY_CONFIG: Record<ExpenseCategory, { 
  label: string; 
  icon: string;
  colorClass: string;
}> = {
  food: { 
    label: 'Food', 
    icon: 'shopping-cart',
    colorClass: 'bg-category-food'
  },
  transport: { 
    label: 'Transport', 
    icon: 'car',
    colorClass: 'bg-category-transport'
  },
  bills: { 
    label: 'Bills', 
    icon: 'file-text',
    colorClass: 'bg-category-bills'
  },
  shopping: { 
    label: 'Shopping', 
    icon: 'shopping-bag',
    colorClass: 'bg-category-shopping'
  },
  entertainment: { 
    label: 'Entertainment', 
    icon: 'tv',
    colorClass: 'bg-category-entertainment'
  },
  health: { 
    label: 'Health', 
    icon: 'heart',
    colorClass: 'bg-category-health'
  },
  other: { 
    label: 'Other', 
    icon: 'more-horizontal',
    colorClass: 'bg-category-other'
  },
};

export const CATEGORIES = Object.keys(CATEGORY_CONFIG) as ExpenseCategory[];
