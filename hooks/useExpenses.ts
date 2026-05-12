'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { ExpenseRow, ExpenseInsert as DbExpenseInsert } from '@/lib/supabase/database.types';
import { ExpenseInsert, getSignedAmount } from '@/lib/types';

export function useExpenses(userId: string | undefined) {
  const [expenses, setExpenses] = useState<ExpenseRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  // Fetch expenses
  const fetchExpenses = useCallback(async () => {
    if (!userId) {
      setExpenses([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const { data, error: fetchError } = await supabase
      .from('expenses')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
      setExpenses([]);
    } else {
      setExpenses(data ?? []);
    }
    setLoading(false);
  }, [userId, supabase]);

  // Add expense
  const addExpense = useCallback(async (expense: ExpenseInsert) => {
    if (!userId) return { error: 'Not authenticated' };

    const insertData: DbExpenseInsert = {
      user_id: userId,
      description: expense.description,
      amount: expense.amount,
      category: expense.category,
      date: expense.date,
      type: expense.type,
      is_recurring: expense.is_recurring ?? false,
    };

    const { data, error: insertError } = await supabase
      .from('expenses')
      .insert(insertData)
      .select()
      .single();

    if (insertError) {
      return { error: insertError.message };
    }

    setExpenses(prev => {
      const updated = [data, ...prev];
      return [...updated].sort((a, b) =>
        new Date(b.date).getTime() - new Date(a.date).getTime()
      );
    });
    return { data };
  }, [userId, supabase]);

  // Delete expense
  const deleteExpense = useCallback(async (expenseId: string) => {
    const { error: deleteError } = await supabase
      .from('expenses')
      .delete()
      .eq('id', expenseId);

    if (deleteError) {
      return { error: deleteError.message };
    }

    setExpenses(prev => prev.filter(e => e.id !== expenseId));
    return { success: true };
  }, [supabase]);

  // Update expense
  const updateExpense = useCallback(async (expenseId: string, updates: Partial<ExpenseInsert>) => {
    const { data, error: updateError } = await supabase
      .from('expenses')
      .update(updates)
      .eq('id', expenseId)
      .select()
      .single();

    if (updateError) {
      return { error: updateError.message };
    }

    setExpenses(prev => prev.map(e => e.id === expenseId ? data : e));
    return { data };
  }, [supabase]);

  // Daily spend (expenses only) for each day of the given month.
  // Defaults to current month. For past months shows all days; for current month up to today.
  const getSparklineData = useCallback((year?: number, month?: number) => {
    const now = new Date();
    const targetYear = year ?? now.getFullYear();
    const targetMonth = month ?? now.getMonth();
    const isCurrentMonth = targetYear === now.getFullYear() && targetMonth === now.getMonth();
    const lastDay = isCurrentMonth
      ? now.getDate()
      : new Date(targetYear, targetMonth + 1, 0).getDate();

    const daily = new Array(lastDay).fill(0);
    for (const e of expenses) {
      if (e.type !== 'expense') continue;
      const d = new Date(e.date);
      if (d.getMonth() !== targetMonth || d.getFullYear() !== targetYear) continue;
      const day = d.getDate();
      if (day < 1 || day > lastDay) continue;
      daily[day - 1] += e.amount;
    }
    return daily;
  }, [expenses]);

  // Monthly stats for the given month (defaults to current month).
  const getMonthlyStats = useCallback((year?: number, month?: number) => {
    const now = new Date();
    const targetYear = year ?? now.getFullYear();
    const targetMonth = month ?? now.getMonth();
    const prevMonth = targetMonth === 0 ? 11 : targetMonth - 1;
    const prevMonthYear = targetMonth === 0 ? targetYear - 1 : targetYear;

    const currentMonthExpenses = expenses.filter(e => {
      const date = new Date(e.date);
      return date.getMonth() === targetMonth && date.getFullYear() === targetYear;
    });

    const lastMonthExpenses = expenses.filter(e => {
      const date = new Date(e.date);
      return date.getMonth() === prevMonth && date.getFullYear() === prevMonthYear;
    });

    const currentTotal = currentMonthExpenses.reduce((sum, e) => sum + getSignedAmount(e.amount, e.type), 0);
    const lastTotal = lastMonthExpenses.reduce((sum, e) => sum + getSignedAmount(e.amount, e.type), 0);

    const percentageChange = lastTotal === 0
      ? 0
      : Math.round(((currentTotal - lastTotal) / lastTotal) * 100);

    return {
      total: currentTotal,
      percentageChange,
    };
  }, [expenses]);

  useEffect(() => {
    // Initial and dependency-driven fetch for this hook.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchExpenses();
  }, [fetchExpenses]);

  return {
    expenses,
    loading,
    error,
    addExpense,
    deleteExpense,
    updateExpense,
    refetch: fetchExpenses,
    getMonthlyStats,
    getSparklineData,
  };
}
