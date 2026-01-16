'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import { ExpenseCategory, CATEGORY_CONFIG, CATEGORIES, ExpenseInsert } from '@/lib/types';
import { CategoryIcon } from '@/components/icons/CategoryIcon';
import { cn } from '@/lib/utils';

interface AddExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (expense: ExpenseInsert) => void;
  isLoading?: boolean;
}

export function AddExpenseModal({ isOpen, onClose, onSubmit, isLoading }: AddExpenseModalProps) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('food');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [isRecurring, setIsRecurring] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount || parseFloat(amount) <= 0) return;
    
    onSubmit({
      description,
      amount: parseFloat(amount),
      category,
      date: new Date(date).toISOString(),
      is_recurring: isRecurring,
    });
    
    // Reset form
    setDescription('');
    setAmount('');
    setCategory('food');
    setDate(new Date().toISOString().split('T')[0]);
    setIsRecurring(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative w-full max-w-lg bg-bg-card rounded-t-3xl p-6 pb-8 animate-slide-up">
        {/* Handle */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2 w-12 h-1.5 bg-bg-elevated rounded-full" />
        
        {/* Header */}
        <div className="flex items-center justify-between mb-6 mt-2">
          <h2 className="text-xl font-bold text-text-primary">Add Expense</h2>
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-bg-elevated transition-colors"
          >
            <X className="w-5 h-5 text-text-secondary" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">
              Description
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., Whole Foods Market"
              className="w-full px-4 py-3 bg-bg-input rounded-xl text-text-primary 
                         placeholder:text-text-muted border border-transparent
                         focus:border-primary focus:outline-none transition-colors"
              required
            />
          </div>
          
          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">
              Amount
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary font-medium">
                $
              </span>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                step="0.01"
                min="0"
                className="w-full pl-8 pr-4 py-3 bg-bg-input rounded-xl text-text-primary 
                           placeholder:text-text-muted border border-transparent
                           focus:border-primary focus:outline-none transition-colors"
                required
              />
            </div>
          </div>
          
          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-3">
              Category
            </label>
            <div className="grid grid-cols-4 gap-2">
              {CATEGORIES.map((cat) => {
                const config = CATEGORY_CONFIG[cat];
                const isSelected = category === cat;
                
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={cn(
                      'flex flex-col items-center gap-2 p-3 rounded-xl transition-all',
                      isSelected 
                        ? 'bg-primary/20 border-2 border-primary' 
                        : 'bg-bg-input border-2 border-transparent hover:bg-bg-elevated'
                    )}
                  >
                    <CategoryIcon 
                      category={cat} 
                      className={cn(
                        'w-5 h-5',
                        isSelected ? 'text-primary' : 'text-text-secondary'
                      )} 
                    />
                    <span className={cn(
                      'text-xs font-medium',
                      isSelected ? 'text-primary' : 'text-text-secondary'
                    )}>
                      {config.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          
          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-3 bg-bg-input rounded-xl text-text-primary 
                         border border-transparent
                         focus:border-primary focus:outline-none transition-colors"
            />
          </div>
          
          {/* Recurring Toggle */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-text-secondary">
              Recurring expense (Auto-pay)
            </span>
            <button
              type="button"
              onClick={() => setIsRecurring(!isRecurring)}
              className={cn(
                'w-12 h-7 rounded-full transition-colors relative',
                isRecurring ? 'bg-primary' : 'bg-bg-input'
              )}
            >
              <span 
                className={cn(
                  'absolute top-1 w-5 h-5 rounded-full bg-white transition-transform',
                  isRecurring ? 'translate-x-6' : 'translate-x-1'
                )}
              />
            </button>
          </div>
          
          {/* Submit */}
          <button
            type="submit"
            disabled={isLoading || !description || !amount}
            className="w-full py-4 bg-primary text-bg-base font-semibold rounded-xl
                       hover:bg-primary-light active:scale-[0.98] transition-all
                       disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Adding...' : 'Add Expense'}
          </button>
        </form>
      </div>
    </div>
  );
}
