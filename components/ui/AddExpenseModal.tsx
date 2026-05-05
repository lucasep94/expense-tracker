'use client';

import { useState } from 'react';
import { ExpenseCategory, ExpenseType, CATEGORY_CONFIG, CATEGORIES, ExpenseInsert } from '@/lib/types';

interface AddExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (expense: ExpenseInsert) => void;
  isLoading?: boolean;
  initialType?: 'expense' | 'income' | 'transfer';
}

const SERIF: React.CSSProperties = {
  fontFamily: 'var(--font-instrument-serif)',
  fontStyle: 'italic',
};

export function AddExpenseModal({ isOpen, onClose, onSubmit, isLoading, initialType }: AddExpenseModalProps) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('food');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [type, setType] = useState<ExpenseType>(initialType === 'income' ? 'income' : 'expense');
  const [note, setNote] = useState('');

  const handleSave = () => {
    if (!description || !amount || parseFloat(amount) <= 0) return;
    const rawAmount = parseFloat(amount);
    onSubmit({
      description,
      amount: rawAmount,
      category,
      date: new Date(date + 'T12:00:00').toISOString(),
      type,
      is_recurring: false,
    });
    resetForm();
  };

  const resetForm = () => {
    setDescription('');
    setAmount('');
    setCategory('food');
    setDate(new Date().toISOString().split('T')[0]);
    setType('expense');
    setNote('');
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  if (!isOpen) return null;

  const canSave = description.trim() && amount && parseFloat(amount) > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#F5F5F5]"
      style={{ fontFamily: 'var(--font-inter), Inter, sans-serif' }}
    >
      <div className="h-full max-w-[390px] mx-auto flex flex-col w-full">

        {/* Header */}
        <div className="bg-black flex items-center gap-3 px-5 shrink-0" style={{ height: 56 }}>
          <button onClick={handleClose} className="text-white text-xl leading-none" aria-label="Go back">
            ←
          </button>
          <span style={SERIF} className="text-white text-[22px] leading-none">Add Expense</span>
        </div>

        {/* Hero — Amount */}
        <div className="bg-black flex flex-col justify-center px-5 py-7 shrink-0 gap-2.5" style={{ minHeight: 180 }}>
          <p className="text-[#555555] text-[9px] font-medium tracking-[1.5px]">AMOUNT</p>
          <div className="flex items-end">
            <span style={SERIF} className="text-white text-[60px] leading-none mr-0.5">$</span>
            <input
              type="text"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ''))}
              placeholder="0.00"
              className="bg-transparent text-white text-[60px] leading-none flex-1 outline-none border-none placeholder:text-[#333333] min-w-0"
              style={SERIF}
              autoFocus
            />
          </div>
          <div className="h-[2px] w-14 bg-[#333333]" />
        </div>

        {/* Form */}
        <div className="flex-1 overflow-y-auto">
          <div className="bg-white flex flex-col">

            {/* Description */}
            <div className="flex items-center px-5" style={{ height: 56 }}>
              <span className="text-[#AAAAAA] text-[9px] font-medium tracking-[1px] w-[90px] shrink-0">DESCRIPTION</span>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Lunch at café"
                className="flex-1 text-[#111111] text-[13px] bg-transparent border-none outline-none placeholder:text-[#CCCCCC]"
              />
            </div>
            <div className="h-px bg-[#F2F2F2]" />

            {/* Category */}
            <div className="flex items-center px-5" style={{ height: 56 }}>
              <span className="text-[#AAAAAA] text-[9px] font-medium tracking-[1px] w-[90px] shrink-0">CATEGORY</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                className="flex-1 text-[#111111] text-[13px] bg-transparent border-none outline-none appearance-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{CATEGORY_CONFIG[cat].label}</option>
                ))}
              </select>
              <span className="text-[#CCCCCC] text-xl ml-2">›</span>
            </div>
            <div className="h-px bg-[#F2F2F2]" />

            {/* Date */}
            <div className="flex items-center px-5" style={{ height: 56 }}>
              <span className="text-[#AAAAAA] text-[9px] font-medium tracking-[1px] w-[90px] shrink-0">DATE</span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="flex-1 text-[#111111] text-[13px] bg-transparent border-none outline-none"
              />
            </div>
            <div className="h-px bg-[#F2F2F2]" />

            {/* Type Toggle */}
            <div className="flex items-center px-5" style={{ height: 56 }}>
              <span className="text-[#AAAAAA] text-[9px] font-medium tracking-[1px] w-[90px] shrink-0">TYPE</span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setType('expense')}
                  className={`px-[14px] py-[6px] text-[9px] font-semibold tracking-[0.5px] transition-colors ${
                    type === 'expense' ? 'bg-black text-white' : 'text-[#AAAAAA]'
                  }`}
                >
                  EXPENSE
                </button>
                <button
                  type="button"
                  onClick={() => setType('income')}
                  className={`px-[14px] py-[6px] text-[9px] font-semibold tracking-[0.5px] transition-colors ${
                    type === 'income' ? 'bg-black text-white' : 'text-[#AAAAAA]'
                  }`}
                >
                  INCOME
                </button>
              </div>
            </div>
            <div className="h-px bg-[#F2F2F2]" />

            {/* Note */}
            <div className="flex items-center px-5" style={{ height: 56 }}>
              <span className="text-[#AAAAAA] text-[9px] font-medium tracking-[1px] w-[90px] shrink-0">NOTE</span>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add a note..."
                className="flex-1 text-[#111111] text-[13px] bg-transparent border-none outline-none placeholder:text-[#CCCCCC]"
              />
            </div>

          </div>
        </div>

        {/* Save Button */}
        <button
          onClick={handleSave}
          disabled={isLoading || !canSave}
          className="bg-black text-white flex items-center justify-center text-[14px] font-semibold shrink-0 disabled:opacity-40 transition-opacity"
          style={{ height: 56 }}
        >
          {isLoading ? 'Saving...' : 'Save Expense'}
        </button>

      </div>
    </div>
  );
}
