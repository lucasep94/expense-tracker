'use client';

import { TrendingUp, TrendingDown } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

interface SpendingSummaryProps {
  total: number;
  percentageChange: number;
}

export function SpendingSummary({ total, percentageChange }: SpendingSummaryProps) {
  const isPositive = percentageChange > 0;
  
  return (
    <div className="px-5 py-8 text-center animate-fade-in">
      <p className="text-text-secondary text-sm font-medium tracking-wide uppercase mb-2">
        Total Monthly Spending
      </p>
      <h2 className="text-5xl font-bold text-text-primary tracking-tight mb-4">
        {formatCurrency(total)}
      </h2>
      <div 
        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold ${
          isPositive 
            ? 'bg-primary/20 text-primary-light' 
            : 'bg-red-500/20 text-red-400'
        }`}
      >
        {isPositive ? (
          <TrendingUp className="w-4 h-4" />
        ) : (
          <TrendingDown className="w-4 h-4" />
        )}
        <span>
          {isPositive ? '↗' : '↘'} {Math.abs(percentageChange)}% VS LAST MONTH
        </span>
      </div>
    </div>
  );
}
