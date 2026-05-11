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
}

export default function SwipeableRow({ expense, onDelete, isLast, children }: SwipeableRowProps) {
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
    <div
      style={{
        position: 'relative',
        overflow: 'hidden',
        borderBottom: isLast ? 'none' : '1px solid var(--color-rule)',
      }}
    >
      {/* Action layer behind the row */}
      <motion.div
        style={{
          position: 'absolute',
          right: 0,
          top: 0,
          bottom: 0,
          width: CONFIRM_WIDTH,
          background: 'var(--color-accent)',
          display: 'flex',
          alignItems: 'stretch',
          opacity: confirming ? 1 : deleteOpacity,
        }}
      >
        {confirming ? (
          <>
            <button
              onClick={handleCancel}
              style={{
                flex: 1,
                background: 'rgba(0,0,0,0.18)',
                border: 'none',
                color: 'white',
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: '0.4px',
                cursor: 'pointer',
              }}
            >
              CANCEL
            </button>
            <button
              onClick={handleConfirm}
              style={{
                flex: 1,
                background: 'transparent',
                border: 'none',
                color: 'white',
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: '0.4px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 3,
              }}
            >
              <Trash2 size={14} color="white" strokeWidth={2} />
              DELETE
            </button>
          </>
        ) : (
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 3,
            }}
          >
            <Trash2 size={16} color="white" strokeWidth={1.8} />
            <span style={{ color: 'white', fontSize: 10, fontWeight: 600, letterSpacing: '0.4px' }}>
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
        style={{ x, width: '100%', background: 'var(--color-paper)', touchAction: 'pan-y', userSelect: 'none', WebkitUserSelect: 'none' }}
        onDragEnd={handleDragEnd}
      >
        {children}
      </motion.div>
    </div>
  );
}
