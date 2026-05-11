'use client';

import { Plus } from 'lucide-react';

interface FloatingActionButtonProps {
  onClick: () => void;
}

export function FloatingActionButton({ onClick }: FloatingActionButtonProps) {
  return (
    <div
      style={{
        position: 'fixed',
        bottom: 'calc(92px + env(safe-area-inset-bottom, 0px))',
        right: 18,
        zIndex: 40,
      }}
    >
      <button
        onClick={onClick}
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
          flexShrink: 0,
        }}
        aria-label="Add expense"
      >
        <Plus size={22} color="var(--color-paper)" strokeWidth={2} />
      </button>
    </div>
  );
}
