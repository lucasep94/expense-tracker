'use client'
import { LayoutDashboard, Receipt, BarChart2, Settings } from 'lucide-react'
import { motion } from 'framer-motion'

type Tab = 'dashboard' | 'expenses' | 'reports' | 'settings'

interface BottomNavProps {
  activeTab: Tab
  onTabChange: (tab: Tab) => void
}

const tabs: { id: Tab; icon: React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>; label: string }[] = [
  { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { id: 'expenses',  icon: Receipt,         label: 'Expenses'  },
  { id: 'reports',   icon: BarChart2,        label: 'Reports'   },
  { id: 'settings',  icon: Settings,         label: 'Settings'  },
]

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  return (
    <nav
      className="shrink-0 flex border-t border-black/[0.07] bg-white/60 backdrop-blur-md dark:border-white/[0.08] dark:bg-white/[0.04]"
      style={{
        height: 'calc(70px + env(safe-area-inset-bottom, 0px))',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      {tabs.map(({ id, icon: Icon, label }) => {
        const active = activeTab === id
        return (
          <button
            key={id}
            onClick={() => onTabChange(id)}
            className="relative flex flex-1 flex-col items-center gap-1 py-3"
          >
            {active && (
              <motion.div
                layoutId="nav-indicator"
                className="absolute inset-x-3 top-0 h-[2px] rounded-full bg-black dark:bg-white"
                transition={{ type: 'spring', stiffness: 500, damping: 35 }}
              />
            )}
            <Icon
              size={20}
              strokeWidth={1.5}
              className={active ? 'text-black dark:text-white' : 'text-black/30 dark:text-white/30'}
            />
            <span className={`text-[10px] tracking-wide ${active ? 'text-black dark:text-white font-medium' : 'text-black/30 dark:text-white/30'}`}>
              {label}
            </span>
          </button>
        )
      })}
    </nav>
  )
}
