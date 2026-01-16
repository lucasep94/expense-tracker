'use client';

import { Home, BarChart3, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

type Tab = 'home' | 'analytics' | 'settings';

interface BottomNavProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

const tabs: { id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-bg-card/95 backdrop-blur-md border-t border-bg-elevated z-50">
      <div className="max-w-lg mx-auto px-8 py-3">
        <div className="flex items-center justify-between">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            const Icon = tab.icon;
            
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={cn(
                  'flex flex-col items-center gap-1 px-6 py-2 rounded-xl transition-all duration-200',
                  isActive 
                    ? 'text-primary' 
                    : 'text-text-muted hover:text-text-secondary'
                )}
              >
                <Icon className={cn('w-6 h-6', isActive && 'stroke-[2.5px]')} />
                <span className="text-xs font-medium">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
