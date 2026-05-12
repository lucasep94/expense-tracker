'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { BudgetRow } from '@/lib/supabase/database.types';
import { ExpenseCategory } from '@/lib/types';

export function useBudgets(userId: string | undefined) {
  const [budgets, setBudgets] = useState<BudgetRow[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const fetchBudgets = useCallback(async () => {
    if (!userId) {
      setBudgets([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from('budgets')
      .select('*')
      .eq('user_id', userId);
    setBudgets(data ?? []);
    setLoading(false);
  }, [userId, supabase]);

  const setBudget = useCallback(async (category: ExpenseCategory, monthly_limit: number) => {
    if (!userId) return;
    const { data, error } = await supabase
      .from('budgets')
      .upsert(
        { user_id: userId, category, monthly_limit },
        { onConflict: 'user_id,category' }
      )
      .select()
      .single();

    if (!error && data) {
      setBudgets(prev => {
        const exists = prev.find(b => b.category === category);
        return exists
          ? prev.map(b => b.category === category ? data : b)
          : [...prev, data];
      });
    }
    return { error };
  }, [userId, supabase]);

  const deleteBudget = useCallback(async (category: ExpenseCategory) => {
    if (!userId) return;
    await supabase
      .from('budgets')
      .delete()
      .eq('user_id', userId)
      .eq('category', category);
    setBudgets(prev => prev.filter(b => b.category !== category));
  }, [userId, supabase]);

  useEffect(() => {
    void fetchBudgets();
  }, [fetchBudgets]);

  return { budgets, loading, setBudget, deleteBudget };
}
