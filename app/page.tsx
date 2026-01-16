'use client';

import { useState, useCallback } from 'react';
import { Header } from '@/components/ui/Header';
import { SpendingSummary } from '@/components/ui/SpendingSummary';
import { CategoryFilter } from '@/components/ui/CategoryFilter';
import { ExpenseList } from '@/components/ui/ExpenseList';
import { FloatingActionButton } from '@/components/ui/FloatingActionButton';
import { BottomNav } from '@/components/ui/BottomNav';
import { AddExpenseModal } from '@/components/ui/AddExpenseModal';
import { AuthForm } from '@/components/auth/AuthForm';
import { useAuth } from '@/hooks/useAuth';
import { useExpenses } from '@/hooks/useExpenses';
import { ExpenseCategory, ExpenseInsert } from '@/lib/types';
import { getMonthName } from '@/lib/utils';
import { LogOut, Loader2 } from 'lucide-react';

type Tab = 'home' | 'analytics' | 'settings';

export default function Home() {
  const { user, loading: authLoading, signIn, signUp, signOut } = useAuth();
  const { 
    expenses, 
    loading: expensesLoading, 
    addExpense, 
    getMonthlyStats 
  } = useExpenses(user?.id);
  
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory | 'all'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAddingExpense, setIsAddingExpense] = useState(false);
  
  const stats = getMonthlyStats();

  const handleAddExpense = useCallback(async (newExpense: ExpenseInsert) => {
    setIsAddingExpense(true);
    const result = await addExpense(newExpense);
    setIsAddingExpense(false);
    
    if (!result.error) {
      setIsModalOpen(false);
    }
  }, [addExpense]);

  const handleSignOut = useCallback(async () => {
    await signOut();
  }, [signOut]);

  // Loading state
  if (authLoading) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-bg-base">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  // Not authenticated - show auth form
  if (!user) {
    return <AuthForm onSignIn={signIn} onSignUp={signUp} />;
  }

  // Authenticated - show main app
  return (
    <div className="min-h-dvh bg-bg-base max-w-lg mx-auto relative">
      {/* Background gradient */}
      <div 
        className="absolute top-0 left-0 right-0 h-80 pointer-events-none"
        style={{
          background: 'linear-gradient(180deg, hsl(var(--primary-hue), 40%, 15%) 0%, var(--bg-base) 100%)',
        }}
      />
      
      {/* Content */}
      <div className="relative">  
        
        {activeTab === 'home' && (
          <>
            {expensesLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
              </div>
            ) : (
              <>
                <SpendingSummary 
                  total={stats.total} 
                  percentageChange={stats.percentageChange} 
                />
                
                <CategoryFilter 
                  selectedCategory={selectedCategory}
                  onSelectCategory={setSelectedCategory}
                />
                
                <ExpenseList 
                  expenses={expenses}
                  filter={selectedCategory}
                  onViewAll={() => console.log('View all clicked')}
                  onExpenseClick={(expense) => console.log('Expense clicked:', expense)}
                />
              </>
            )}
          </>
        )}
        
        {activeTab === 'analytics' && (
          <div className="px-5 py-12 text-center">
            <p className="text-text-secondary">Analytics coming soon...</p>
          </div>
        )}
        
        {activeTab === 'settings' && (
          <div className="px-5 py-8">
            <h2 className="text-xl font-bold text-text-primary mb-6">Settings</h2>
            
            {/* User info */}
            <div className="bg-bg-card rounded-2xl p-4 mb-4">
              <p className="text-text-secondary text-sm">Signed in as</p>
              <p className="text-text-primary font-medium">{user.email}</p>
            </div>
            
            {/* Sign out */}
            <button
              onClick={handleSignOut}
              className="w-full flex items-center justify-center gap-2 py-4 bg-bg-card text-red-400 font-medium rounded-2xl hover:bg-bg-elevated transition-colors"
            >
              <LogOut className="w-5 h-5" />
              Sign Out
            </button>
          </div>
        )}
      </div>
      
      {activeTab === 'home' && (
        <FloatingActionButton onClick={() => setIsModalOpen(true)} />
      )}
      
      <BottomNav 
        activeTab={activeTab} 
        onTabChange={setActiveTab} 
      />
      
      <AddExpenseModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddExpense}
        isLoading={isAddingExpense}
      />
    </div>
  );
}
