'use client';

import { 
  ShoppingCart, 
  Car, 
  FileText, 
  ShoppingBag, 
  Tv, 
  Heart, 
  MoreHorizontal,
  Fuel
} from 'lucide-react';
import { ExpenseCategory } from '@/lib/types';

const iconMap: Record<ExpenseCategory, React.ComponentType<{ className?: string }>> = {
  food: ShoppingCart,
  transport: Car,
  bills: FileText,
  shopping: ShoppingBag,
  entertainment: Tv,
  health: Heart,
  other: MoreHorizontal,
};

interface CategoryIconProps {
  category: ExpenseCategory;
  className?: string;
}

export function CategoryIcon({ category, className = 'w-6 h-6' }: CategoryIconProps) {
  const Icon = iconMap[category] || MoreHorizontal;
  return <Icon className={className} />;
}

export function FuelIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return <Fuel className={className} />;
}
