'use client';

import { useState, useRef, useEffect } from 'react';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  animate,
  useDragControls,
  type PanInfo,
} from 'framer-motion';
import {
  ShoppingCart, Car, FileText, ShoppingBag, Tv, Heart, MoreHorizontal,
  Calendar, FileEdit,
} from 'lucide-react';
import { ExpenseCategory, ExpenseType, CATEGORY_CONFIG, CATEGORIES, ExpenseInsert } from '@/lib/types';

const SHEET_HEIGHT = 600;
const DISMISS_VELOCITY = 500;
const DISMISS_DISTANCE = 180;

const SERIF: React.CSSProperties = {
  fontFamily: 'var(--font-instrument-serif)',
  fontStyle: 'italic',
};

const categoryIcons: Record<ExpenseCategory, React.ComponentType<{ size?: number; style?: React.CSSProperties }>> = {
  food: ShoppingCart,
  transport: Car,
  bills: FileText,
  shopping: ShoppingBag,
  entertainment: Tv,
  health: Heart,
  other: MoreHorizontal,
};

interface AddExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (expense: ExpenseInsert) => void;
  isLoading?: boolean;
  initialType?: 'expense' | 'income' | 'transfer';
}

const SPRING_OPEN  = { type: 'spring', stiffness: 350, damping: 36 } as const;
const SPRING_CLOSE = { type: 'spring', stiffness: 300, damping: 30 } as const;
const SPRING_SNAP  = { type: 'spring', stiffness: 400, damping: 40 } as const;

export function AddExpenseModal({ isOpen, onClose, onSubmit, isLoading, initialType }: AddExpenseModalProps) {
  const [note, setNote] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('food');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [type, setType] = useState<ExpenseType>(initialType === 'income' ? 'income' : 'expense');

  const amountRef = useRef<HTMLInputElement>(null);
  const dateInputRef = useRef<HTMLInputElement>(null);

  // y starts off-screen; manually driven — avoids conflict with drag
  const y = useMotionValue(SHEET_HEIGHT);
  const dragControls = useDragControls();

  // Drive enter/exit animation via useEffect instead of initial/animate/exit props
  useEffect(() => {
    if (isOpen) {
      y.set(SHEET_HEIGHT);
      animate(y, 0, SPRING_OPEN);
      const timer = setTimeout(() => amountRef.current?.focus(), 360);
      return () => clearTimeout(timer);
    } else {
      animate(y, SHEET_HEIGHT, SPRING_CLOSE);
    }
  }, [isOpen, y]);

  useEffect(() => {
    setType(initialType === 'income' ? 'income' : 'expense');
  }, [initialType]);

  const resetForm = () => {
    setNote('');
    setAmount('');
    setCategory('food');
    setDate(new Date().toISOString().split('T')[0]);
    setType('expense');
  };

  const triggerClose = () => {
    animate(y, SHEET_HEIGHT, {
      ...SPRING_CLOSE,
      onComplete: () => {
        resetForm();
        onClose();
      },
    });
  };

  const handleSave = () => {
    if (!note.trim() || !amount || parseFloat(amount) <= 0) return;
    onSubmit({
      description: note.trim(),
      amount: parseFloat(amount),
      category,
      date: new Date(date + 'T12:00:00').toISOString(),
      type,
      is_recurring: false,
    });
    resetForm();
  };

  function handleDragEnd(_: unknown, info: PanInfo) {
    const shouldDismiss =
      info.velocity.y > DISMISS_VELOCITY ||
      (info.offset.y > DISMISS_DISTANCE && info.velocity.y >= 0);

    if (shouldDismiss) {
      animate(y, SHEET_HEIGHT, {
        ...SPRING_CLOSE,
        onComplete: () => {
          resetForm();
          onClose();
        },
      });
    } else {
      animate(y, 0, SPRING_SNAP);
    }
  }

  const canSave = note.trim() && amount && parseFloat(amount) > 0;

  const formatDate = (dateStr: string) => {
    const today = new Date().toISOString().split('T')[0];
    if (dateStr === today) return 'Today';
    return new Date(dateStr + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const openDatePicker = () => {
    const input = dateInputRef.current;
    if (!input) return;
    try {
      (input as HTMLInputElement & { showPicker?: () => void }).showPicker?.();
    } catch {
      input.click();
    }
  };

  return (
    <>
      {/* Backdrop — fades in/out independently */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="backdrop"
            className="fixed inset-0 z-40"
            style={{ background: 'rgba(0,0,0,0.5)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={triggerClose}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Sheet — always mounted, position driven by y MotionValue */}
      <motion.div
        drag="y"
        dragControls={dragControls}
        dragListener={false}
        dragConstraints={{ top: 0 }}
        dragElastic={{ top: 0.05, bottom: 0 }}
        dragMomentum={false}
        onDragEnd={handleDragEnd}
        className="fixed bottom-0 left-0 right-0 z-50 mx-auto flex flex-col"
        style={{
          maxWidth: 390,
          height: SHEET_HEIGHT,
          y,
          borderRadius: '20px 20px 0 0',
          background: 'var(--color-paper)',
          fontFamily: 'var(--font-inter), Inter, sans-serif',
          overflow: 'hidden',
          pointerEvents: isOpen ? 'auto' : 'none',
        }}
      >
        {/* Drag Handle */}
        <div
          onPointerDown={(e) => dragControls.start(e)}
          className="flex justify-center pt-3 pb-2 shrink-0"
          style={{ touchAction: 'none', cursor: 'grab' }}
        >
          <div style={{ width: 36, height: 4, borderRadius: 2, background: 'var(--color-rule)' }} />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 pb-3 shrink-0">
          <span style={{ color: 'var(--color-ink)', fontSize: 16, fontWeight: 600 }}>
            {type === 'income' ? 'New income' : 'New expense'}
          </span>
          <button
            onClick={handleSave}
            disabled={isLoading || !canSave}
            style={{
              color: 'hsl(145, 63%, 42%)',
              fontSize: 16,
              fontWeight: 600,
              opacity: !canSave || isLoading ? 0.35 : 1,
              transition: 'opacity 150ms',
            }}
          >
            {isLoading ? 'Saving…' : 'Save'}
          </button>
        </div>

        {/* Type Tabs */}
        <div className="flex px-5 pb-4 gap-5 shrink-0">
          {(['expense', 'income'] as ExpenseType[]).map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              style={{
                fontSize: 13,
                fontWeight: 500,
                color: type === t ? 'var(--color-ink)' : 'var(--color-muted)',
                borderBottom: type === t ? '2px solid var(--color-ink)' : '2px solid transparent',
                paddingBottom: 4,
                transition: 'color 150ms, border-color 150ms',
                textTransform: 'capitalize',
              }}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Amount */}
        <div className="px-5 py-5 shrink-0" style={{ background: 'var(--color-panel)' }}>
          <p style={{ color: 'var(--color-muted)', fontSize: 9, fontWeight: 500, letterSpacing: '1.5px', marginBottom: 8 }}>
            AMOUNT
          </p>
          <div className="flex items-end">
            <span style={{ ...SERIF, color: 'var(--color-ink)', fontSize: 52, lineHeight: 1, marginRight: 2 }}>$</span>
            <input
              ref={amountRef}
              type="text"
              inputMode="decimal"
              value={amount}
              onChange={(e) => {
                const normalized = e.target.value.replace(/,/g, '.');
                setAmount(normalized.replace(/[^0-9.]/g, ''));
              }}
              placeholder="0.00"
              style={{
                ...SERIF,
                color: 'var(--color-ink)',
                fontSize: 52,
                lineHeight: 1,
                flex: 1,
                background: 'transparent',
                border: 'none',
                outline: 'none',
                minWidth: 0,
                caretColor: 'var(--color-ink)',
              }}
              className="placeholder:text-[color:var(--color-rule)]"
            />
          </div>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto overscroll-contain">

          {/* Category Grid */}
          <div className="px-5 pt-4 pb-2">
            <p style={{ color: 'var(--color-muted)', fontSize: 9, fontWeight: 500, letterSpacing: '1.5px', marginBottom: 10 }}>
              CATEGORY
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {CATEGORIES.map((cat) => {
                const Icon = categoryIcons[cat];
                const isSelected = category === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 5,
                      padding: '10px 8px',
                      borderRadius: 10,
                      border: isSelected ? 'none' : '1px solid var(--color-rule)',
                      background: isSelected ? 'var(--color-ink)' : 'transparent',
                      color: isSelected ? 'var(--color-paper)' : 'var(--color-ink)',
                      transition: 'background 150ms, color 150ms, border-color 150ms',
                      cursor: 'pointer',
                    }}
                  >
                    <Icon size={18} />
                    <span style={{ fontSize: 10, fontWeight: 500 }}>
                      {CATEGORY_CONFIG[cat].label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ height: 1, background: 'var(--color-rule)', margin: '8px 20px' }} />

          {/* Date row */}
          <div
            className="flex items-center px-5"
            style={{ height: 52, cursor: 'pointer' }}
            onClick={openDatePicker}
          >
            <Calendar size={16} style={{ color: 'var(--color-muted)', marginRight: 10, flexShrink: 0 }} />
            <span style={{ color: 'var(--color-muted)', fontSize: 13, flex: 1 }}>Date</span>
            <span style={{ color: 'var(--color-ink)', fontSize: 13 }}>{formatDate(date)}</span>
            <span style={{ color: 'var(--color-muted)', fontSize: 18, marginLeft: 4, lineHeight: 1 }}>›</span>
            <input
              ref={dateInputRef}
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="sr-only"
              aria-label="Select date"
              tabIndex={-1}
            />
          </div>

          <div style={{ height: 1, background: 'var(--color-rule)', margin: '0 20px' }} />

          {/* Note row */}
          <div className="flex items-center px-5" style={{ height: 52 }}>
            <FileEdit size={16} style={{ color: 'var(--color-muted)', marginRight: 10, flexShrink: 0 }} />
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add a note…"
              style={{
                flex: 1,
                color: 'var(--color-ink)',
                fontSize: 13,
                background: 'transparent',
                border: 'none',
                outline: 'none',
                caretColor: 'var(--color-ink)',
              }}
              className="placeholder:text-[color:var(--color-muted)]"
            />
          </div>

        </div>
      </motion.div>
    </>
  );
}
