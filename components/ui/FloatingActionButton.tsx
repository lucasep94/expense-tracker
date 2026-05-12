'use client';

import { Plus } from 'lucide-react';

interface FloatingActionButtonProps {
  onClick: () => void;
}

export function FloatingActionButton({ onClick }: FloatingActionButtonProps) {
  return (
    <div
      className="fixed right-[18px] z-40"
      style={{ bottom: 'calc(92px + env(safe-area-inset-bottom, 0px))' }}
    >
      <button
        onClick={onClick}
        aria-label="Add expense"
        className="w-[52px] h-[52px] rounded-full flex items-center justify-center bg-[#0a0a0a] text-white dark:bg-white dark:text-[#0a0a0a] hover:opacity-90 active:scale-[0.97] transition-all"
      >
        <Plus size={22} strokeWidth={2} />
      </button>
    </div>
  );
}
