'use client';

import { useState } from 'react';
import { motion, useMotionValue, useTransform, animate } from 'framer-motion';
import { Trash2 } from 'lucide-react';
import type { Expense } from '@/lib/types';

const SWIPE_THRESHOLD = -60;
const MAX_DRAG = -80;
const CONFIRM_WIDTH = 160;

interface SwipeableRowProps {
  expense: Expense;
  onDelete: (id: string) => void;
  isLast: boolean;
  children: React.ReactNode;
  onTap?: () => void;
}

export default function SwipeableRow({ expense, onDelete, children, onTap }: SwipeableRowProps) {
  const x = useMotionValue(0);
  const [confirming, setConfirming] = useState(false);

  const deleteOpacity = useTransform(x, [0, MAX_DRAG], [0, 1]);

  async function handleDragEnd() {
    if (x.get() < SWIPE_THRESHOLD) {
      await animate(x, -CONFIRM_WIDTH, { type: 'spring', stiffness: 400, damping: 40 });
      setConfirming(true);
    } else {
      animate(x, 0, { type: 'spring', stiffness: 400, damping: 40 });
    }
  }

  async function handleConfirm() {
    setConfirming(false);
    await animate(x, -400, { duration: 0.22, ease: 'easeIn' });
    onDelete(expense.id);
  }

  function handleCancel() {
    setConfirming(false);
    animate(x, 0, { type: 'spring', stiffness: 400, damping: 40 });
  }

  return (
    <div className="relative overflow-hidden rounded-2xl">
      {/* Action layer behind the row */}
      <motion.div
        className="absolute right-0 top-0 bottom-0 flex items-stretch bg-red-500/90 dark:bg-red-400/90 rounded-2xl"
        style={{
          width: CONFIRM_WIDTH,
          opacity: confirming ? 1 : deleteOpacity,
        }}
      >
        {confirming ? (
          <>
            <button
              onClick={handleCancel}
              className="flex-1 bg-black/20 border-none text-white text-[11px] font-semibold tracking-wider cursor-pointer"
            >
              CANCEL
            </button>
            <button
              onClick={handleConfirm}
              className="flex-1 bg-transparent border-none text-white text-[11px] font-bold tracking-wider cursor-pointer flex flex-col items-center justify-center gap-1"
            >
              <Trash2 size={14} color="white" strokeWidth={2} />
              DELETE
            </button>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center gap-1">
            <Trash2 size={16} color="white" strokeWidth={1.8} />
            <span className="text-white text-[10px] font-semibold tracking-wider">
              DELETE
            </span>
          </div>
        )}
      </motion.div>

      {/* Row foreground — draggable */}
      <motion.div
        drag={confirming ? false : 'x'}
        dragDirectionLock
        dragConstraints={{ left: MAX_DRAG, right: 0 }}
        dragElastic={0}
        style={{
          x,
          width: '100%',
          touchAction: 'pan-y',
          userSelect: 'none',
          WebkitUserSelect: 'none',
          cursor: 'pointer',
        }}
        onDragEnd={handleDragEnd}
        onClick={() => {
          if (confirming) {
            handleCancel();
          } else if (Math.abs(x.get()) < 5) {
            onTap?.();
          }
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}
