'use client';

import { useState, useCallback } from 'react';
import { AuthForm } from '@/components/auth/AuthForm';
import { AddExpenseModal } from '@/components/ui/AddExpenseModal';
import { useAuth } from '@/hooks/useAuth';
import { useExpenses } from '@/hooks/useExpenses';
import { ExpenseInsert, CATEGORY_CONFIG } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

type Tab = 'dashboard' | 'expenses' | 'reports' | 'settings';

const TABS: { id: Tab; label: string }[] = [
  { id: 'dashboard', label: 'DASHBOARD' },
  { id: 'expenses', label: 'EXPENSES' },
  { id: 'reports', label: 'REPORTS' },
  { id: 'settings', label: 'SETTINGS' },
];

function formatTxDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

const SERIF: React.CSSProperties = {
  fontFamily: 'var(--font-instrument-serif)',
  fontStyle: 'italic',
};

export default function Home() {
  const { user, loading: authLoading, signIn, signUp, signOut } = useAuth();
  const { expenses, loading: expensesLoading, addExpense, getMonthlyStats } = useExpenses(user?.id);

  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAddingExpense, setIsAddingExpense] = useState(false);

  const stats = getMonthlyStats();

  const handleAddExpense = useCallback(async (newExpense: ExpenseInsert) => {
    setIsAddingExpense(true);
    const result = await addExpense(newExpense);
    setIsAddingExpense(false);
    if (!result.error) setIsModalOpen(false);
  }, [addExpense]);

  const monthLabel = new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

  if (authLoading) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-[#F5F5F5]">
        <Loader2 className="w-8 h-8 animate-spin text-black" />
      </div>
    );
  }

  if (!user) {
    return <AuthForm onSignIn={signIn} onSignUp={signUp} />;
  }

  const recentExpenses = expenses.slice(0, 5);

  const headerTitle = activeTab === 'dashboard' ? 'Dashboard'
    : activeTab === 'expenses' ? 'Expenses'
    : activeTab === 'reports' ? 'Reports'
    : 'Settings';

  return (
    <div
      className="h-dvh max-w-[390px] mx-auto flex flex-col"
      style={{ fontFamily: 'var(--font-inter), Inter, sans-serif' }}
    >
      {/* ── Header ── */}
      <header className="bg-black flex items-center px-5 shrink-0" style={{ height: 56 }}>
        <h1 style={SERIF} className="text-white text-[22px] leading-none">
          {headerTitle}
        </h1>
        <div className="flex-1" />
        {activeTab === 'dashboard' && (
          <>
            <span className="text-[#555555] text-[11px] mr-3">{monthLabel}</span>
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-white text-black text-[12px] font-semibold px-[14px] py-[6px]"
            >
              + Add
            </button>
          </>
        )}
        {activeTab === 'expenses' && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-white text-black text-[12px] font-semibold px-[14px] py-[6px]"
          >
            + Add
          </button>
        )}
      </header>

      {/* ── Scrollable Content ── */}
      <main className="flex-1 overflow-y-auto bg-[#F5F5F5]">

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="px-5 py-5 flex flex-col gap-4">
            {expensesLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-black" />
              </div>
            ) : (
              <>
                {/* Balance Card */}
                <div className="bg-white p-5 flex flex-col gap-2">
                  <p className="text-[#AAAAAA] text-[9px] font-medium tracking-[1.5px]">TOTAL SPENDING</p>
                  <p style={SERIF} className="text-black text-[38px] leading-none">
                    {formatCurrency(stats.total)}
                  </p>
                  <p className="text-[#888888] text-[11px]">
                    {stats.percentageChange > 0 ? '↑' : stats.percentageChange < 0 ? '↓' : '→'}{' '}
                    {Math.abs(stats.percentageChange)}% from last month
                  </p>
                </div>

                {/* Mini Row */}
                <div className="flex gap-3">
                  <div className="flex-1 bg-white p-4 flex flex-col gap-1.5">
                    <p className="text-[#AAAAAA] text-[9px] font-medium tracking-[1px]">INCOME</p>
                    <p style={SERIF} className="text-black text-[22px] leading-none">$0.00</p>
                    <p className="text-[#AAAAAA] text-[10px]">—</p>
                  </div>
                  <div className="flex-1 bg-white p-4 flex flex-col gap-1.5">
                    <p className="text-[#AAAAAA] text-[9px] font-medium tracking-[1px]">EXPENSES</p>
                    <p style={SERIF} className="text-black text-[22px] leading-none">
                      {formatCurrency(stats.total)}
                    </p>
                    <p className={`text-[10px] ${stats.percentageChange > 0 ? 'text-red-600' : 'text-green-700'}`}>
                      {stats.percentageChange !== 0
                        ? `${stats.percentageChange > 0 ? '↑' : '↓'} ${Math.abs(stats.percentageChange)}%`
                        : '—'}
                    </p>
                  </div>
                </div>

                {/* Transactions Card */}
                <div className="bg-white flex flex-col">
                  <div className="flex items-center px-5 py-4">
                    <h2 className="text-black text-[14px] font-semibold">Recent Transactions</h2>
                    <div className="flex-1" />
                    <button
                      onClick={() => setActiveTab('expenses')}
                      className="text-[#999999] text-[11px]"
                    >
                      See all →
                    </button>
                  </div>
                  <div className="h-px bg-[#E8E8E8]" />

                  {recentExpenses.length === 0 ? (
                    <p className="text-[#AAAAAA] text-sm text-center py-10">No transactions yet</p>
                  ) : (
                    <div>
                      {recentExpenses.map((expense, idx) => (
                        <div key={expense.id}>
                          <div className="flex items-center gap-3 px-5 py-3">
                            <div className="flex-1 min-w-0">
                              <p className="text-[#111111] text-[13px] font-medium truncate">
                                {expense.description}
                              </p>
                              <p className="text-[#AAAAAA] text-[10px]">
                                {CATEGORY_CONFIG[expense.category].label} · {formatTxDate(expense.date)}
                              </p>
                            </div>
                            <p className="text-black text-[13px] font-semibold shrink-0">
                              −{formatCurrency(expense.amount)}
                            </p>
                          </div>
                          {idx < recentExpenses.length - 1 && (
                            <div className="h-px bg-[#F0F0F0]" />
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* Expenses Tab */}
        {activeTab === 'expenses' && (
          <div className="px-5 py-5 flex flex-col gap-4">
            <div className="bg-white flex flex-col">
              <div className="flex items-center px-5 py-4">
                <h2 className="text-black text-[14px] font-semibold">All Expenses</h2>
                <div className="flex-1" />
                <p className="text-[#AAAAAA] text-[11px]">{expenses.length} total</p>
              </div>
              <div className="h-px bg-[#E8E8E8]" />
              {expensesLoading ? (
                <div className="flex items-center justify-center py-10">
                  <Loader2 className="w-6 h-6 animate-spin text-black" />
                </div>
              ) : expenses.length === 0 ? (
                <p className="text-[#AAAAAA] text-sm text-center py-10">No expenses yet</p>
              ) : (
                <div>
                  {expenses.map((expense, idx) => (
                    <div key={expense.id}>
                      <div className="flex items-center gap-3 px-5 py-3">
                        <div className="flex-1 min-w-0">
                          <p className="text-[#111111] text-[13px] font-medium truncate">
                            {expense.description}
                          </p>
                          <p className="text-[#AAAAAA] text-[10px]">
                            {CATEGORY_CONFIG[expense.category].label} · {formatTxDate(expense.date)}
                          </p>
                        </div>
                        <p className="text-black text-[13px] font-semibold shrink-0">
                          −{formatCurrency(expense.amount)}
                        </p>
                      </div>
                      {idx < expenses.length - 1 && (
                        <div className="h-px bg-[#F0F0F0]" />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Reports Tab */}
        {activeTab === 'reports' && (
          <div className="flex items-center justify-center py-20">
            <p className="text-[#AAAAAA] text-sm">Reports coming soon</p>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="px-5 py-5 flex flex-col gap-3">
            <div className="bg-white">
              <div className="px-5 py-4">
                <p className="text-[#AAAAAA] text-[9px] font-medium tracking-[1.5px] mb-1">SIGNED IN AS</p>
                <p className="text-[#111111] text-[13px]">{user.email}</p>
              </div>
            </div>
            <button
              onClick={() => signOut()}
              className="bg-white px-5 py-4 text-left text-red-500 text-[13px] font-medium"
            >
              Sign Out
            </button>
          </div>
        )}
      </main>

      {/* ── Tab Bar ── */}
      <nav
        className="shrink-0 bg-white border-t border-[#E8E8E8] flex"
        style={{ height: 70 }}
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center text-[9px] tracking-[0.5px] transition-colors ${
                isActive ? 'bg-black text-white font-semibold' : 'text-[#AAAAAA] font-medium'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* ── Add Expense Modal ── */}
      <AddExpenseModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddExpense}
        isLoading={isAddingExpense}
      />
    </div>
  );
}
