'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { ExpenseRow, ExpenseInsert as DbExpenseInsert } from '@/lib/supabase/database.types';
import { ExpenseInsert, getSignedAmount } from '@/lib/types';
import { enqueue, getQueue, dequeue } from '@/lib/offline/queue';

export function useExpenses(userId: string | undefined) {
  const [expenses, setExpenses] = useState<ExpenseRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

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

    if (!navigator.onLine) {
      const localId = `local_${Date.now()}`;
      const optimistic: ExpenseRow = {
        id: localId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        user_id: insertData.user_id,
        description: insertData.description,
        amount: insertData.amount,
        category: insertData.category ?? 'other',
        date: insertData.date ?? new Date().toISOString(),
        type: insertData.type,
        is_recurring: insertData.is_recurring ?? false,
      };
      setExpenses(prev =>
        [optimistic, ...prev].sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
        )
      );
      enqueue({ id: localId, type: 'add', payload: insertData as Record<string, unknown>, localId });
      return { data: optimistic };
    }

    const { data, error: insertError } = await supabase
      .from('expenses')
      .insert(insertData)
      .select()
      .single();

    if (insertError) return { error: insertError.message };

    setExpenses(prev =>
      [data, ...prev].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      )
    );
    return { data };
  }, [userId, supabase]);

  const deleteExpense = useCallback(async (expenseId: string) => {
    if (!navigator.onLine) {
      setExpenses(prev => prev.filter(e => e.id !== expenseId));
      enqueue({ id: `del_${expenseId}`, type: 'delete', payload: { id: expenseId } });
      return { success: true };
    }

    const { error: deleteError } = await supabase
      .from('expenses')
      .delete()
      .eq('id', expenseId);

    if (deleteError) return { error: deleteError.message };

    setExpenses(prev => prev.filter(e => e.id !== expenseId));
    return { success: true };
  }, [supabase]);

  const updateExpense = useCallback(async (expenseId: string, updates: Partial<ExpenseInsert>) => {
    if (!navigator.onLine) {
      setExpenses(prev =>
        prev.map(e => e.id === expenseId ? { ...e, ...updates } : e)
      );
      enqueue({ id: `upd_${expenseId}`, type: 'update', payload: { id: expenseId, ...updates } });
      return { data: null };
    }

    const { data, error: updateError } = await supabase
      .from('expenses')
      .update(updates)
      .eq('id', expenseId)
      .select()
      .single();

    if (updateError) return { error: updateError.message };

    setExpenses(prev => prev.map(e => e.id === expenseId ? data : e));
    return { data };
  }, [supabase]);

  // Drain the offline queue when we come back online
  useEffect(() => {
    const drain = async () => {
      if (!userId) return;
      const queue = getQueue();
      if (queue.length === 0) return;

      await Promise.all(queue.map(async (mutation) => {
        try {
          if (mutation.type === 'add') {
            const { localId, ...rest } = mutation;
            void localId;
            const insertData = rest.payload as DbExpenseInsert;
            const { data } = await supabase.from('expenses').insert(insertData).select().single();
            if (data && mutation.localId) {
              setExpenses(prev =>
                prev.map(e => e.id === mutation.localId ? data : e)
              );
            }
          } else if (mutation.type === 'update') {
            const { id, ...updates } = mutation.payload as { id: string } & Partial<ExpenseInsert>;
            await supabase.from('expenses').update(updates).eq('id', id);
          } else if (mutation.type === 'delete') {
            const { id } = mutation.payload as { id: string };
            await supabase.from('expenses').delete().eq('id', id);
          }
          dequeue(mutation.id);
        } catch {
          // Leave mutation in queue to retry next time
        }
      }));
    };

    window.addEventListener('online', drain);
    return () => window.removeEventListener('online', drain);
  }, [userId, supabase]);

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

    return { total: currentTotal, percentageChange };
  }, [expenses]);

  useEffect(() => {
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
