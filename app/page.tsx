'use client';

import { useState, useCallback } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { Search, Loader2, Receipt, SlidersHorizontal } from 'lucide-react';
import { AuthForm } from '@/components/auth/AuthForm';
import { AddExpenseModal } from '@/components/ui/AddExpenseModal';
import { BalanceBlock } from '@/components/ui/BalanceBlock';
import { CategoryFilter } from '@/components/ui/CategoryFilter';
import { FloatingActionButton } from '@/components/ui/FloatingActionButton';
import { CategoryIcon } from '@/components/icons/CategoryIcon';
import SwipeableRow from '@/components/ui/SwipeableRow';
import { useAuth } from '@/hooks/useAuth';
import { useExpenses } from '@/hooks/useExpenses';
import { useBudgets } from '@/hooks/useBudgets';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { Expense, ExpenseInsert, ExpenseCategory, CATEGORY_CONFIG, CATEGORIES, getSignedAmount } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import { BottomNav } from '@/components/ui/BottomNav';
import { MonthPicker } from '@/components/ui/MonthPicker';
import { CategoryBreakdown } from '@/components/ui/CategoryBreakdown';
import { EmptyState } from '@/components/ui/EmptyState';
import { MonthlyTrendChart } from '@/components/ui/MonthlyTrendChart';

type Tab = 'dashboard' | 'expenses' | 'reports' | 'settings';

type DateGroup = { label: string; expenses: Expense[] };

function groupExpensesByDate(expenses: Expense[]): DateGroup[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const map = new Map<string, Expense[]>();

  for (const expense of expenses) {
    const d = new Date(expense.date);
    d.setHours(0, 0, 0, 0);
    const key = d.toISOString();
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(expense);
  }

  return Array.from(map.entries()).map(([key, items]) => {
    const d = new Date(key);
    let label: string;
    if (d.getTime() === today.getTime()) {
      label = 'TODAY';
    } else if (d.getTime() === yesterday.getTime()) {
      label = 'YESTERDAY';
    } else {
      label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase();
    }
    return { label, expenses: items };
  });
}

function formatTime(isoString: string): string {
  return new Date(isoString).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}


export default function Home() {
  const { user, loading: authLoading, signIn, signUp, signOut } = useAuth();
  const { expenses, loading: expensesLoading, addExpense, deleteExpense, updateExpense, getMonthlyStats, getSparklineData } = useExpenses(user?.id);
  const { budgets, setBudget } = useBudgets(user?.id);

  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const { theme, setTheme } = useTheme();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAddingExpense, setIsAddingExpense] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory | 'all'>('all');
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [isMonthPickerOpen, setIsMonthPickerOpen] = useState(false);
  const isOnline = useOnlineStatus();

  const stats = getMonthlyStats(selectedMonth.year, selectedMonth.month);
  const sparklinePoints = getSparklineData(selectedMonth.year, selectedMonth.month);

  const handleAddExpense = useCallback(async (newExpense: ExpenseInsert) => {
    setIsAddingExpense(true);
    const result = await addExpense(newExpense);
    setIsAddingExpense(false);
    if (!result.error) setIsModalOpen(false);
  }, [addExpense]);

  const handleUpdateExpense = useCallback(async (patch: ExpenseInsert) => {
    if (!editingExpense) return;
    setIsAddingExpense(true);
    const result = await updateExpense(editingExpense.id, patch);
    setIsAddingExpense(false);
    if (!result.error) {
      setIsModalOpen(false);
      setEditingExpense(null);
    }
  }, [editingExpense, updateExpense]);

  const openEditModal = useCallback((expense: Expense) => {
    setEditingExpense(expense);
    setIsModalOpen(true);
  }, []);

  if (authLoading) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-[#f5f5f5] dark:bg-[#0a0a0a]">
        <Loader2 className="size-8 animate-spin text-black/40 dark:text-white/40" />
      </div>
    );
  }

  if (!user) {
    return <AuthForm onSignIn={signIn} onSignUp={signUp} />;
  }

  const userHandle = user.email?.split('@')[0] ?? 'User';
  const userInitial = (user.email?.[0] ?? 'U').toUpperCase();
  const currentPeriod = new Date(selectedMonth.year, selectedMonth.month, 1)
    .toLocaleDateString('en-US', { month: 'short' });
  const prevMonthLabel = new Date(selectedMonth.year, selectedMonth.month - 1, 1)
    .toLocaleDateString('en-US', { month: 'short' });
  const trendDelta = stats.percentageChange !== 0
    ? `${stats.percentageChange < 0 ? '−' : '+'}${Math.abs(stats.percentageChange)}% vs ${prevMonthLabel}`
    : undefined;
  const trendDirection: 'up' | 'down' | undefined = stats.percentageChange === 0
    ? undefined
    : stats.percentageChange > 0 ? 'up' : 'down';

  const monthExpenses = expenses.filter(e => {
    const d = new Date(e.date);
    return d.getMonth() === selectedMonth.month && d.getFullYear() === selectedMonth.year;
  });
  const filteredExpenses = selectedCategory === 'all'
    ? monthExpenses
    : monthExpenses.filter(e => e.category === selectedCategory);
  const groups = groupExpensesByDate(filteredExpenses);

  const formatSignedExpense = (expense: Expense) => {
    const signedAmount = getSignedAmount(expense.amount, expense.type);
    const absoluteAmount = Math.abs(signedAmount);
    const prefix = signedAmount < 0 ? '-' : '+';

    return `${prefix}${formatCurrency(absoluteAmount)}`;
  };

  return (
    <div className="app-shell max-w-[390px] mx-auto flex flex-col bg-[#f5f5f5] dark:bg-[#0a0a0a] font-sans">
      {/* ── Offline banner ── */}
      {!isOnline && (
        <div className="shrink-0 px-4 py-2 bg-amber-500/90 dark:bg-amber-600/90 text-white text-[12px] font-medium text-center">
          Offline: changes will sync when back online
        </div>
      )}
      {/* ── Header ── */}
      {activeTab === 'dashboard' ? (
        <header className="header-safe-top shrink-0 flex items-center justify-between px-[22px] pb-2 min-h-[58px]">
          <div>
            <div className="text-[11px] leading-snug text-black/40 dark:text-white/40">
              Good morning
            </div>
            <div className="text-[18px] font-bold tracking-tight text-[#0a0a0a] dark:text-white">
              {userHandle}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              aria-label="Search"
              className="size-9 flex items-center justify-center rounded-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-[#0a0a0a] dark:text-white hover:bg-black/8 dark:hover:bg-white/8 transition-colors"
            >
              <Search size={16} strokeWidth={1.8} />
            </button>
            <div className="size-9 flex items-center justify-center rounded-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-[11px] font-semibold text-[#0a0a0a] dark:text-white">
              {userInitial}
            </div>
          </div>
        </header>
      ) : (
        <header className="header-safe-top shrink-0 flex items-center px-[22px] pb-2 min-h-[58px] border-b border-black/8 dark:border-white/8">
          <h1 className="text-[18px] font-semibold tracking-tight text-[#0a0a0a] dark:text-white">
            {activeTab === 'expenses' ? 'Expenses'
              : activeTab === 'reports' ? 'Reports'
              : 'Settings'}
          </h1>
          {activeTab === 'expenses' && (
            <>
              <div className="flex-1" />
              <button
                onClick={() => setIsModalOpen(true)}
                className="text-xs font-semibold px-3.5 py-1.5 rounded-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-[#0a0a0a] dark:text-white hover:bg-black/8 dark:hover:bg-white/8 transition-colors"
              >
                + Add
              </button>
            </>
          )}
        </header>
      )}

      {/* ── Scrollable Content ── */}
      <main className="flex-1 overflow-y-auto overscroll-contain">

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div>
            {expensesLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="size-6 animate-spin text-black/40 dark:text-white/40" />
              </div>
            ) : (
              <>
                {/* Balance Block + Month Picker */}
                <div className="px-[22px] pt-2 relative">
                  <BalanceBlock
                    amount={stats.total}
                    period={currentPeriod}
                    onPeriodClick={() => setIsMonthPickerOpen(v => !v)}
                    trendDelta={trendDelta}
                    trendDirection={trendDirection}
                    sparklinePoints={sparklinePoints}
                  />
                  <MonthPicker
                    isOpen={isMonthPickerOpen}
                    onClose={() => setIsMonthPickerOpen(false)}
                    selectedMonth={selectedMonth}
                    onSelect={setSelectedMonth}
                    expenses={expenses}
                  />
                </div>

                {/* Category Filter */}
                <div className="px-[22px] pt-4 pb-1">
                  <CategoryFilter
                    selectedCategory={selectedCategory}
                    onSelectCategory={setSelectedCategory}
                  />
                </div>

                {/* Transaction List */}
                <div className="px-[22px] pb-40">
                  {groups.length === 0 ? (
                    selectedCategory !== 'all' ? (
                      <EmptyState
                        icon={SlidersHorizontal}
                        title={`No ${CATEGORY_CONFIG[selectedCategory].label} expenses`}
                        subtitle={`Nothing tracked in ${currentPeriod} for this category`}
                      />
                    ) : (
                      <EmptyState
                        icon={Receipt}
                        title={`Nothing tracked in ${currentPeriod}`}
                        subtitle="Tap the button below to log your first expense"
                        action={{ label: 'Add expense', onClick: () => setIsModalOpen(true) }}
                      />
                    )
                  ) : (
                    groups.map((group) => (
                      <div key={group.label}>
                        {/* Group header */}
                        <div className="pt-4 pb-2">
                          <span className="text-[11px] tracking-widest uppercase text-black/30 dark:text-white/30 font-medium">
                            {group.label}
                          </span>
                        </div>
                        {/* Rows */}
                        <div className="flex flex-col gap-2">
                          {group.expenses.map((expense, i, arr) => (
                            <SwipeableRow
                              key={expense.id}
                              expense={expense}
                              onDelete={deleteExpense}
                              isLast={i === arr.length - 1}
                              onTap={() => openEditModal(expense)}
                            >
                              <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/8 dark:border-white/8 hover:bg-black/8 dark:hover:bg-white/8 transition-colors">
                                {/* Icon container */}
                                <div className="size-10 rounded-xl bg-black/8 dark:bg-white/8 border border-black/10 dark:border-white/10 flex items-center justify-center flex-shrink-0 text-[#0a0a0a] dark:text-white">
                                  <CategoryIcon category={expense.category} className="size-[18px] stroke-[1.5]" />
                                </div>
                                {/* Title + meta */}
                                <div className="flex-1 min-w-0">
                                  <div className="text-[14px] font-semibold tracking-tight text-[#0a0a0a] dark:text-white truncate">
                                    {expense.description}
                                  </div>
                                  <div className="text-[11px] text-black/40 dark:text-white/40 mt-0.5">
                                    {CATEGORY_CONFIG[expense.category].label} · {formatTime(expense.created_at)}
                                  </div>
                                </div>
                                {/* Amount */}
                                <div
                                  className={[
                                    'text-[14px] font-semibold tabular-nums flex-shrink-0',
                                    expense.type === 'expense'
                                      ? 'text-red-500/90 dark:text-red-400/90'
                                      : 'text-emerald-600/90 dark:text-emerald-400/90',
                                  ].join(' ')}
                                >
                                  {formatSignedExpense(expense)}
                                </div>
                              </div>
                            </SwipeableRow>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* Expenses Tab */}
        {activeTab === 'expenses' && (
          <div className="px-[22px] pt-4 pb-20">
            {expensesLoading ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="size-6 animate-spin text-black/40 dark:text-white/40" />
              </div>
            ) : monthExpenses.length === 0 ? (
              <EmptyState
                icon={Receipt}
                title={`No expenses in ${currentPeriod}`}
                subtitle="Use the + button to start tracking"
              />
            ) : (
              groupExpensesByDate(monthExpenses).map((group) => (
                <div key={group.label}>
                  <div className="pt-4 pb-2">
                    <span className="text-[11px] tracking-widest uppercase text-black/30 dark:text-white/30 font-medium">
                      {group.label}
                    </span>
                  </div>
                  <div className="flex flex-col gap-2">
                    {group.expenses.map((expense, i, arr) => (
                      <SwipeableRow
                        key={expense.id}
                        expense={expense}
                        onDelete={deleteExpense}
                        isLast={i === arr.length - 1}
                        onTap={() => openEditModal(expense)}
                      >
                        <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/8 dark:border-white/8 hover:bg-black/8 dark:hover:bg-white/8 transition-colors">
                          <div className="size-10 rounded-xl bg-black/8 dark:bg-white/8 border border-black/10 dark:border-white/10 flex items-center justify-center flex-shrink-0 text-[#0a0a0a] dark:text-white">
                            <CategoryIcon category={expense.category} className="size-[18px] stroke-[1.5]" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-[14px] font-semibold tracking-tight text-[#0a0a0a] dark:text-white truncate">
                              {expense.description}
                            </div>
                            <div className="text-[11px] text-black/40 dark:text-white/40 mt-0.5">
                              {CATEGORY_CONFIG[expense.category].label} · {formatTime(expense.created_at)}
                            </div>
                          </div>
                          <div
                            className={[
                              'text-[14px] font-semibold tabular-nums flex-shrink-0',
                              expense.type === 'expense'
                                ? 'text-red-500/90 dark:text-red-400/90'
                                : 'text-emerald-600/90 dark:text-emerald-400/90',
                            ].join(' ')}
                          >
                            {formatSignedExpense(expense)}
                          </div>
                        </div>
                      </SwipeableRow>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Reports Tab */}
        {activeTab === 'reports' && (
          <div className="px-[22px] pt-4 pb-24 space-y-4">
            <MonthlyTrendChart
              expenses={expenses}
              selectedYear={selectedMonth.year}
              selectedMonth={selectedMonth.month}
              onMonthSelect={(year, month) => setSelectedMonth({ year, month })}
            />
            <div>
              <p className="text-[11px] tracking-widest uppercase text-black/30 dark:text-white/30 font-medium mb-3">
                {currentPeriod} breakdown
              </p>
              <CategoryBreakdown expenses={monthExpenses} budgets={budgets} />
            </div>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="px-[22px] pt-4 pb-20 flex flex-col gap-3">
            <div className="rounded-2xl bg-black/5 dark:bg-white/5 border border-black/8 dark:border-white/8 px-4 py-3.5">
              <p className="text-[11px] tracking-widest uppercase text-black/30 dark:text-white/30 mb-1 font-medium">
                Signed in as
              </p>
              <p className="text-[14px] text-[#0a0a0a] dark:text-white">{user.email}</p>
            </div>
            <div className="rounded-2xl bg-black/5 dark:bg-white/5 border border-black/8 dark:border-white/8 px-4 py-3.5">
              <p className="text-[11px] tracking-widest uppercase text-black/30 dark:text-white/30 mb-3 font-medium">
                Appearance
              </p>
              <div className="flex gap-2">
                {(['light', 'system', 'dark'] as const).map((option) => {
                  const isActive = theme === option;
                  return (
                    <button
                      key={option}
                      onClick={() => setTheme(option)}
                      className={[
                        'flex-1 py-2 rounded-full text-[11px] font-semibold tracking-widest uppercase transition-colors border',
                        isActive
                          ? 'bg-[#0a0a0a] text-white border-transparent dark:bg-white/90 dark:text-[#0a0a0a]'
                          : 'bg-black/5 dark:bg-white/5 border-black/10 dark:border-white/10 text-black/50 dark:text-white/50 hover:bg-black/8 dark:hover:bg-white/8',
                      ].join(' ')}
                    >
                      {option === 'system' ? 'Auto' : option === 'light' ? 'Light' : 'Dark'}
                    </button>
                  );
                })}
              </div>
            </div>
            {/* Monthly Budgets */}
            <div className="rounded-2xl bg-black/5 dark:bg-white/5 border border-black/8 dark:border-white/8 overflow-hidden">
              <p className="text-[11px] tracking-widest uppercase text-black/30 dark:text-white/30 font-medium px-4 pt-3.5 pb-2">
                Monthly budgets
              </p>
              {CATEGORIES.map((cat, i) => {
                const budget = budgets.find(b => b.category === cat);
                return (
                  <div key={cat}>
                    {i > 0 && <div className="h-px bg-black/8 dark:bg-white/8 mx-4" />}
                    <div className="flex items-center px-4 h-12 gap-3">
                      <span className="text-[13px] text-black/60 dark:text-white/60 flex-1">
                        {CATEGORY_CONFIG[cat].label}
                      </span>
                      <div className="flex items-center gap-1">
                        <span className="text-[13px] text-black/30 dark:text-white/30">$</span>
                        <input
                          type="number"
                          inputMode="decimal"
                          min="0"
                          placeholder="—"
                          defaultValue={budget?.monthly_limit ?? ''}
                          key={budget?.monthly_limit ?? cat}
                          onBlur={(e) => {
                            const val = parseFloat(e.target.value);
                            if (e.target.value === '') {
                              // do nothing — user cleared it
                            } else if (!isNaN(val) && val >= 0) {
                              void setBudget(cat, val);
                            }
                          }}
                          className="w-20 bg-transparent border-none outline-none text-right text-[13px] text-[#0a0a0a] dark:text-white tabular-nums placeholder:text-black/20 dark:placeholder:text-white/20"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              onClick={() => signOut()}
              className="rounded-2xl bg-black/5 dark:bg-white/5 border border-black/8 dark:border-white/8 px-4 py-3.5 text-left text-[14px] font-medium text-red-500/90 dark:text-red-400/90 hover:bg-black/8 dark:hover:bg-white/8 transition-colors"
            >
              Sign Out
            </button>
          </div>
        )}
      </main>

      {/* ── Tab Bar ── */}
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />

      {/* ── FAB ── */}
      {(activeTab === 'dashboard' || activeTab === 'expenses') && (
        <FloatingActionButton onClick={() => setIsModalOpen(true)} />
      )}

      {/* ── Add / Edit Expense Modal ── */}
      <AddExpenseModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingExpense(null); }}
        onSubmit={editingExpense ? handleUpdateExpense : handleAddExpense}
        isLoading={isAddingExpense}
        initialType="expense"
        mode={editingExpense ? 'edit' : 'add'}
        initialValues={editingExpense ? {
          description: editingExpense.description,
          amount: editingExpense.amount,
          category: editingExpense.category,
          date: editingExpense.date,
          type: editingExpense.type ?? 'expense',
        } : undefined}
      />
    </div>
  );
}
