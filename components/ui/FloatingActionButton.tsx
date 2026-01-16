'use client';

import { Plus } from 'lucide-react';

interface FloatingActionButtonProps {
  onClick?: () => void;
}

export function FloatingActionButton({ onClick }: FloatingActionButtonProps) {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-24 right-1/2 translate-x-1/2 md:right-8 md:translate-x-0 
                 w-16 h-16 bg-primary rounded-full shadow-lg
                 flex items-center justify-center
                 hover:bg-primary-light hover:scale-110 
                 active:scale-95 transition-all duration-200
                 z-40"
      aria-label="Add expense"
    >
      <Plus className="w-8 h-8 text-bg-base" strokeWidth={2.5} />
    </button>
  );
}
