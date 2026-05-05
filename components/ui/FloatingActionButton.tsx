'use client';

import { Plus, ArrowDown, ArrowLeftRight, ArrowUp } from 'lucide-react';

interface FloatingActionButtonProps {
  expanded: boolean;
  onToggle: () => void;
  onExpenseClick: () => void;
  onIncomeClick: () => void;
  onTransferClick: () => void;
}

const MINI_ACTIONS = [
  { key: 'income',   label: 'Income',   Icon: ArrowDown },
  { key: 'transfer', label: 'Transfer', Icon: ArrowLeftRight },
  { key: 'expense',  label: 'Expense',  Icon: ArrowUp },
] as const;

interface MiniActionRowProps {
  label: string;
  Icon: React.ComponentType<{ size?: number; strokeWidth?: number; color?: string }>;
  onClick: () => void;
}

function MiniActionRow({ label, Icon, onClick }: MiniActionRowProps) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <span
        style={{
          fontSize: 12,
          fontWeight: 500,
          color: 'var(--color-ink)',
          background: 'var(--color-paper)',
          padding: '4px 10px',
          borderRadius: 6,
          border: '1px solid var(--color-rule)',
          boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
          whiteSpace: 'nowrap',
        }}
      >
        {label}
      </span>
      <button
        onClick={onClick}
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          background: 'var(--color-paper)',
          border: '1px solid var(--color-rule)',
          boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          flexShrink: 0,
        }}
        aria-label={label}
      >
        <Icon size={16} strokeWidth={2} color="var(--color-accent)" />
      </button>
    </div>
  );
}

export function FloatingActionButton({
  expanded,
  onToggle,
  onExpenseClick,
  onIncomeClick,
  onTransferClick,
}: FloatingActionButtonProps) {
  const handlers = {
    income: onIncomeClick,
    transfer: onTransferClick,
    expense: onExpenseClick,
  };

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 92,
        right: 18,
        zIndex: 40,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: 10,
      }}
    >
      {MINI_ACTIONS.map(({ key, label, Icon }, i) => (
        <div
          key={key}
          style={{
            opacity: expanded ? 1 : 0,
            transform: expanded ? 'translateY(0)' : 'translateY(12px)',
            transition: `opacity 180ms ease-out ${i * 30}ms, transform 180ms ease-out ${i * 30}ms`,
            pointerEvents: expanded ? 'auto' : 'none',
          }}
        >
          <MiniActionRow label={label} Icon={Icon} onClick={handlers[key]} />
        </div>
      ))}

      <button
        onClick={onToggle}
        style={{
          width: 52,
          height: 52,
          borderRadius: 26,
          background: 'var(--color-accent)',
          boxShadow: '0 6px 16px rgba(0,0,0,0.12), 0 2px 4px rgba(0,0,0,0.06)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: 'none',
          cursor: 'pointer',
          transition: 'transform 180ms ease-out',
          transform: expanded ? 'rotate(45deg)' : 'rotate(0deg)',
          flexShrink: 0,
        }}
        aria-label={expanded ? 'Close actions' : 'Add transaction'}
      >
        <Plus size={22} color="var(--color-paper)" strokeWidth={2} />
      </button>
    </div>
  );
}
