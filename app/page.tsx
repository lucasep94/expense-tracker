'use client';

import { useState, useCallback } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { Search, Loader2 } from 'lucide-react';
import { AuthForm } from '@/components/auth/AuthForm';
import { AddExpenseModal } from '@/components/ui/AddExpenseModal';
import { BalanceBlock } from '@/components/ui/BalanceBlock';
import { CategoryFilter } from '@/components/ui/CategoryFilter';
import { FloatingActionButton } from '@/components/ui/FloatingActionButton';
import { CategoryIcon } from '@/components/icons/CategoryIcon';
import SwipeableRow from '@/components/ui/SwipeableRow';
import { useAuth } from '@/hooks/useAuth';
import { useExpenses } from '@/hooks/useExpenses';
import { Expense, ExpenseInsert, ExpenseCategory, CATEGORY_CONFIG, getSignedAmount } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';

type Tab = 'dashboard' | 'expenses' | 'reports' | 'settings';

const TABS: { id: Tab; label: string }[] = [
  { id: 'dashboard', label: 'DASHBOARD' },
  { id: 'expenses', label: 'EXPENSES' },
  { id: 'reports', label: 'REPORTS' },
  { id: 'settings', label: 'SETTINGS' },
];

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

function getPrevMonthName(): string {
  const d = new Date();
  d.setMonth(d.getMonth() - 1);
  return d.toLocaleDateString('en-US', { month: 'short' });
}

export default function Home() {
  const { user, loading: authLoading, signIn, signUp, signOut } = useAuth();
  const { expenses, loading: expensesLoading, addExpense, deleteExpense, getMonthlyStats, getSparklineData } = useExpenses(user?.id);

  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const { theme, setTheme } = useTheme();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAddingExpense, setIsAddingExpense] = useState(false);
  const [fabExpanded, setFabExpanded] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory | 'all'>('all');
  const [initialExpenseType, setInitialExpenseType] = useState<'expense' | 'income' | 'transfer'>('expense');

  const stats = getMonthlyStats();
  const sparklinePoints = getSparklineData();

  const handleAddExpense = useCallback(async (newExpense: ExpenseInsert) => {
    setIsAddingExpense(true);
    const result = await addExpense(newExpense);
    setIsAddingExpense(false);
    if (!result.error) setIsModalOpen(false);
  }, [addExpense]);

  const handleFabExpense = useCallback(() => {
    setInitialExpenseType('expense');
    setFabExpanded(false);
    setIsModalOpen(true);
  }, []);

  const handleFabIncome = useCallback(() => {
    setInitialExpenseType('income');
    setFabExpanded(false);
    setIsModalOpen(true);
  }, []);

  const handleFabTransfer = useCallback(() => {
    setInitialExpenseType('transfer');
    setFabExpanded(false);
    setIsModalOpen(true);
  }, []);

  if (authLoading) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-[var(--color-paper)]">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--color-muted)' }} />
      </div>
    );
  }

  if (!user) {
    return <AuthForm onSignIn={signIn} onSignUp={signUp} />;
  }

  const userHandle = user.email?.split('@')[0] ?? 'User';
  const userInitial = (user.email?.[0] ?? 'U').toUpperCase();
  const currentPeriod = new Date().toLocaleDateString('en-US', { month: 'long' });
  const trendDelta = stats.percentageChange !== 0
    ? `${stats.percentageChange < 0 ? '−' : '+'}${Math.abs(stats.percentageChange)}% vs ${getPrevMonthName()}`
    : undefined;

  const filteredExpenses = selectedCategory === 'all'
    ? expenses
    : expenses.filter(e => e.category === selectedCategory);
  const groups = groupExpensesByDate(filteredExpenses);

  const formatSignedExpense = (expense: Expense) => {
    const signedAmount = getSignedAmount(expense.amount, expense.type);
    const absoluteAmount = Math.abs(signedAmount);
    const prefix = signedAmount < 0 ? '-' : '+';

    return `${prefix}${formatCurrency(absoluteAmount)}`;
  };

  return (
    <div
      className="h-dvh max-w-[390px] mx-auto flex flex-col"
      style={{ background: 'var(--color-paper)', fontFamily: 'var(--font-sans)' }}
    >
      {/* ── Header ── */}
      {activeTab === 'dashboard' ? (
        <header
          className="shrink-0 flex items-center justify-between px-[22px]"
          style={{ paddingTop: 10, paddingBottom: 6, minHeight: 50 }}
        >
          <div>
            <div style={{ fontSize: 11, color: 'var(--color-muted)', lineHeight: 1.4 }}>
              Good morning
            </div>
            <div style={{ fontSize: 15, fontWeight: 600, letterSpacing: '-0.2px', color: 'var(--color-ink)' }}>
              {userHandle}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <Search size={18} strokeWidth={1.5} color="var(--color-body)" />
            <div
              style={{
                width: 30, height: 30, borderRadius: 15,
                background: 'var(--color-panel)',
                border: '1px solid var(--color-rule)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 11, fontWeight: 600, color: 'var(--color-body)',
                flexShrink: 0,
              }}
            >
              {userInitial}
            </div>
          </div>
        </header>
      ) : (
        <header
          className="shrink-0 flex items-center px-[22px]"
          style={{ height: 50, borderBottom: '1px solid var(--color-rule)' }}
        >
          <h1 style={{ fontSize: 15, fontWeight: 600, color: 'var(--color-ink)' }}>
            {activeTab === 'expenses' ? 'Expenses'
              : activeTab === 'reports' ? 'Reports'
              : 'Settings'}
          </h1>
          {activeTab === 'expenses' && (
            <>
              <div style={{ flex: 1 }} />
              <button
                onClick={() => {
                  setInitialExpenseType('expense');
                  setIsModalOpen(true);
                }}
                style={{
                  fontSize: 12, fontWeight: 600,
                  color: 'var(--color-ink)',
                  padding: '6px 14px',
                  border: '1px solid var(--color-rule)',
                  borderRadius: 6,
                  background: 'transparent',
                  cursor: 'pointer',
                }}
              >
                + Add
              </button>
            </>
          )}
        </header>
      )}

      {/* ── Scrollable Content ── */}
      <main className="flex-1 overflow-y-auto" style={{ background: 'var(--color-paper)' }}>

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div>
            {expensesLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-6 h-6 animate-spin" style={{ color: 'var(--color-muted)' }} />
              </div>
            ) : (
              <>
                {/* Balance Block */}
                <div className="px-[22px]">
                  <BalanceBlock
                    amount={stats.total}
                    period={currentPeriod}
                    trendDelta={trendDelta}
                    sparklinePoints={sparklinePoints}
                  />
                </div>

                {/* Category Filter */}
                <div style={{ padding: '16px 22px 4px' }}>
                  <CategoryFilter
                    selectedCategory={selectedCategory}
                    onSelectCategory={setSelectedCategory}
                  />
                </div>

                {/* Transaction List */}
                <div className="px-[22px]" style={{ paddingBottom: 160 }}>
                  {groups.length === 0 ? (
                    <p style={{ color: 'var(--color-muted)', textAlign: 'center', padding: '40px 0', fontSize: 13 }}>
                      No transactions yet
                    </p>
                  ) : (
                    groups.map((group) => (
                      <div key={group.label}>
                        {/* Group header */}
                        <div style={{ padding: '14px 0 4px' }}>
                          <span
                            style={{
                              fontFamily: 'var(--font-mono)',
                              fontSize: 10,
                              color: 'var(--color-muted)',
                              letterSpacing: '0.6px',
                              textTransform: 'uppercase',
                            }}
                          >
                            {group.label}
                          </span>
                        </div>
                        {/* Rows */}
                        {group.expenses.map((expense, i, arr) => (
                          <SwipeableRow
                            key={expense.id}
                            expense={expense}
                            onDelete={deleteExpense}
                            isLast={i === arr.length - 1}
                          >
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 12,
                                padding: '8px 0',
                              }}
                            >
                              {/* Icon container */}
                              <div
                                style={{
                                  width: 32, height: 32, borderRadius: 8,
                                  background: 'var(--color-panel)',
                                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                                  flexShrink: 0,
                                  color: 'var(--color-ink-2)',
                                }}
                              >
                                <CategoryIcon category={expense.category} className="w-[15px] h-[15px] stroke-[1.5]" />
                              </div>
                              {/* Title + meta */}
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <div
                                  style={{
                                    fontSize: 13, fontWeight: 500, lineHeight: 1.2,
                                    color: 'var(--color-ink)',
                                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                                  }}
                                >
                                  {expense.description}
                                </div>
                                <div style={{ fontSize: 11, color: 'var(--color-muted)', marginTop: 2 }}>
                                  {CATEGORY_CONFIG[expense.category].label} · {formatTime(expense.created_at)}
                                </div>
                              </div>
                              {/* Amount */}
                              <div
                                style={{
                                  fontSize: 13, fontWeight: 600,
                                  fontVariantNumeric: 'tabular-nums',
                                  color: expense.type === 'expense' ? 'var(--color-accent)' : 'var(--color-ink)',
                                  flexShrink: 0,
                                }}
                              >
                                {formatSignedExpense(expense)}
                              </div>
                            </div>
                          </SwipeableRow>
                        ))}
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
          <div className="px-[22px]" style={{ paddingTop: 16, paddingBottom: 80 }}>
            {expensesLoading ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="w-6 h-6 animate-spin" style={{ color: 'var(--color-muted)' }} />
              </div>
            ) : expenses.length === 0 ? (
              <p style={{ color: 'var(--color-muted)', textAlign: 'center', padding: '40px 0', fontSize: 13 }}>
                No expenses yet
              </p>
            ) : (
              groupExpensesByDate(expenses).map((group) => (
                <div key={group.label}>
                  <div style={{ padding: '14px 0 4px' }}>
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: 10,
                        color: 'var(--color-muted)',
                        letterSpacing: '0.6px',
                        textTransform: 'uppercase',
                      }}
                    >
                      {group.label}
                    </span>
                  </div>
                  {group.expenses.map((expense, i, arr) => (
                    <SwipeableRow
                      key={expense.id}
                      expense={expense}
                      onDelete={deleteExpense}
                      isLast={i === arr.length - 1}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0' }}>
                        <div
                          style={{
                            width: 32, height: 32, borderRadius: 8,
                            background: 'var(--color-panel)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            flexShrink: 0, color: 'var(--color-ink-2)',
                          }}
                        >
                          <CategoryIcon category={expense.category} className="w-[15px] h-[15px] stroke-[1.5]" />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{
                            fontSize: 13, fontWeight: 500, lineHeight: 1.2,
                            color: 'var(--color-ink)',
                            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                          }}>
                            {expense.description}
                          </div>
                          <div style={{ fontSize: 11, color: 'var(--color-muted)', marginTop: 2 }}>
                            {CATEGORY_CONFIG[expense.category].label} · {formatTime(expense.created_at)}
                          </div>
                        </div>
                        <div style={{
                          fontSize: 13, fontWeight: 600,
                          fontVariantNumeric: 'tabular-nums',
                          color: expense.type === 'expense' ? 'var(--color-accent)' : 'var(--color-ink)',
                          flexShrink: 0,
                        }}>
                          {formatSignedExpense(expense)}
                        </div>
                      </div>
                    </SwipeableRow>
                  ))}
                </div>
              ))
            )}
          </div>
        )}

        {/* Reports Tab */}
        {activeTab === 'reports' && (
          <div className="flex items-center justify-center py-20">
            <p style={{ color: 'var(--color-muted)', fontSize: 13 }}>Reports coming soon</p>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="px-[22px]" style={{ paddingTop: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ border: '1px solid var(--color-rule)', borderRadius: 10, padding: '14px 16px' }}>
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--color-muted)', letterSpacing: '0.6px', textTransform: 'uppercase', marginBottom: 4 }}>
                Signed in as
              </p>
              <p style={{ fontSize: 13, color: 'var(--color-ink)' }}>{user.email}</p>
            </div>
            <div style={{ border: '1px solid var(--color-rule)', borderRadius: 10, padding: '14px 16px' }}>
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--color-muted)', letterSpacing: '0.6px', textTransform: 'uppercase', marginBottom: 12 }}>
                Appearance
              </p>
              <div style={{ display: 'flex', gap: 8 }}>
                {(['light', 'system', 'dark'] as const).map((option) => (
                  <button
                    key={option}
                    onClick={() => setTheme(option)}
                    style={{
                      flex: 1,
                      padding: '8px 0',
                      borderRadius: 6,
                      fontSize: 11,
                      fontWeight: 600,
                      letterSpacing: '0.4px',
                      textTransform: 'uppercase',
                      cursor: 'pointer',
                      transition: 'background 120ms, color 120ms, border-color 120ms',
                      border: theme === option ? '1px solid var(--color-ink)' : '1px solid var(--color-rule)',
                      background: theme === option ? 'var(--color-ink)' : 'transparent',
                      color: theme === option ? 'var(--color-paper)' : 'var(--color-muted)',
                    }}
                  >
                    {option === 'system' ? 'Auto' : option === 'light' ? 'Light' : 'Dark'}
                  </button>
                ))}
              </div>
            </div>
            <button
              onClick={() => signOut()}
              style={{
                border: '1px solid var(--color-rule)', borderRadius: 10,
                padding: '14px 16px', textAlign: 'left',
                fontSize: 13, fontWeight: 500, color: '#e53e3e',
                background: 'transparent', cursor: 'pointer',
              }}
            >
              Sign Out
            </button>
          </div>
        )}
      </main>

      {/* ── Tab Bar ── */}
      <nav
        className="shrink-0 flex"
        style={{
          height: 70,
          background: 'var(--color-paper)',
          borderTop: '1px solid var(--color-rule)',
        }}
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex-1 flex items-center justify-center text-[9px] tracking-[0.5px] transition-colors"
              style={{
                fontWeight: isActive ? 600 : 500,
                color: isActive ? 'var(--color-ink)' : 'var(--color-muted)',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* ── FAB backdrop ── */}
      {fabExpanded && (
        <div
          className="fixed inset-0 z-30"
          onClick={() => setFabExpanded(false)}
          aria-hidden="true"
        />
      )}

      {/* ── FAB ── */}
      {(activeTab === 'dashboard' || activeTab === 'expenses') && (
        <FloatingActionButton
          expanded={fabExpanded}
          onToggle={() => setFabExpanded(prev => !prev)}
          onExpenseClick={handleFabExpense}
          onIncomeClick={handleFabIncome}
          onTransferClick={handleFabTransfer}
        />
      )}

      {/* ── Add Expense Modal ── */}
      <AddExpenseModal
        key={initialExpenseType}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddExpense}
        isLoading={isAddingExpense}
        initialType={initialExpenseType}
      />
    </div>
  );
}
