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

  // Cumulative daily net balance for the current month (up to today)
  const getSparklineData = useCallback(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const today = now.getDate();

    const result: number[] = [];
    let runningTotal = 0;
    for (let day = 1; day <= today; day++) {
      const dayNet = expenses
        .filter(e => {
          const d = new Date(e.date);
          return (
            d.getMonth() === currentMonth &&
            d.getFullYear() === currentYear &&
            d.getDate() === day
          );
        })
        .reduce((sum, e) => sum + getSignedAmount(e.amount, e.type), 0);
      runningTotal += dayNet;
      result.push(runningTotal);
    }
    return result;
  }, [expenses]);

  // Calculate monthly stats
  const getMonthlyStats = useCallback(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;

    const currentMonthExpenses = expenses.filter(e => {
      const date = new Date(e.date);
      return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    });

    const lastMonthExpenses = expenses.filter(e => {
      const date = new Date(e.date);
      return date.getMonth() === lastMonth && date.getFullYear() === lastMonthYear;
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
