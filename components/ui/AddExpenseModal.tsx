'use client';

import { useReducer, useRef, useEffect } from 'react';
import {
  m,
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

const categoryIcons: Record<ExpenseCategory, React.ComponentType<{ size?: number; className?: string }>> = {
  food: ShoppingCart,
  transport: Car,
  bills: FileText,
  shopping: ShoppingBag,
  entertainment: Tv,
  health: Heart,
  other: MoreHorizontal,
};

interface InitialValues {
  description?: string;
  amount?: number;
  category?: ExpenseCategory;
  date?: string;
  type?: ExpenseType;
}

interface AddExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (expense: ExpenseInsert) => void;
  isLoading?: boolean;
  initialType?: 'expense' | 'income' | 'transfer';
  mode?: 'add' | 'edit';
  initialValues?: InitialValues;
}

const SPRING_OPEN  = { type: 'spring', stiffness: 350, damping: 36 } as const;
const SPRING_CLOSE = { type: 'spring', stiffness: 300, damping: 30 } as const;
const SPRING_SNAP  = { type: 'spring', stiffness: 400, damping: 40 } as const;

// ── Form state ────────────────────────────────────────────────────────────────

interface FormState {
  note: string;
  amount: string;
  category: ExpenseCategory;
  date: string;
  type: ExpenseType;
  errors: { amount?: string; description?: string; date?: string };
}

type FormAction =
  | { type: 'OPEN'; payload: FormState }
  | { type: 'SET_NOTE'; note: string }
  | { type: 'SET_AMOUNT'; amount: string }
  | { type: 'SET_CATEGORY'; category: ExpenseCategory }
  | { type: 'SET_DATE'; date: string }
  | { type: 'SET_TYPE'; expenseType: ExpenseType }
  | { type: 'CLEAR_ERROR'; field: 'amount' | 'description' | 'date' }
  | { type: 'SET_ERRORS'; errors: FormState['errors'] };

function formReducer(state: FormState, action: FormAction): FormState {
  switch (action.type) {
    case 'OPEN':
      return action.payload;
    case 'SET_NOTE':
      return { ...state, note: action.note };
    case 'SET_AMOUNT':
      return { ...state, amount: action.amount };
    case 'SET_CATEGORY':
      return { ...state, category: action.category };
    case 'SET_DATE':
      return { ...state, date: action.date };
    case 'SET_TYPE':
      return { ...state, type: action.expenseType };
    case 'CLEAR_ERROR':
      return { ...state, errors: { ...state.errors, [action.field]: undefined } };
    case 'SET_ERRORS':
      return { ...state, errors: action.errors };
  }
}

function makeInitialFormState(
  mode: 'add' | 'edit',
  initialType: 'expense' | 'income' | 'transfer' | undefined,
  initialValues: InitialValues | undefined,
): FormState {
  const today = new Date().toISOString().split('T')[0];
  if (mode === 'edit' && initialValues) {
    return {
      note: initialValues.description ?? '',
      amount: initialValues.amount != null ? String(initialValues.amount) : '',
      category: initialValues.category ?? 'food',
      date: initialValues.date ? initialValues.date.split('T')[0] : today,
      type: initialValues.type ?? 'expense',
      errors: {},
    };
  }
  return {
    note: '',
    amount: '',
    category: 'food',
    date: today,
    type: initialType === 'income' ? 'income' : 'expense',
    errors: {},
  };
}

// ── Component ─────────────────────────────────────────────────────────────────

export function AddExpenseModal({ isOpen, onClose, onSubmit, isLoading, initialType, mode = 'add', initialValues }: AddExpenseModalProps) {
  const [{ note, amount, category, date, type, errors }, dispatch] = useReducer(
    formReducer,
    undefined,
    () => makeInitialFormState(mode, initialType, initialValues),
  );

  const amountRef = useRef<HTMLInputElement>(null);
  const dateInputRef = useRef<HTMLInputElement>(null);

  const y = useMotionValue(SHEET_HEIGHT);
  const dragControls = useDragControls();

  // Hydrate form with a single dispatch when the modal opens
  useEffect(() => {
    if (!isOpen) return;
    dispatch({ type: 'OPEN', payload: makeInitialFormState(mode, initialType, initialValues) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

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

  const triggerClose = () => {
    animate(y, SHEET_HEIGHT, { ...SPRING_CLOSE, onComplete: onClose });
  };

  const validate = (): boolean => {
    const newErrors: FormState['errors'] = {};
    const numAmount = parseFloat(amount);
    if (!amount || isNaN(numAmount) || numAmount <= 0) {
      newErrors.amount = 'Enter a valid amount';
    } else if (numAmount > 1_000_000) {
      newErrors.amount = 'Amount seems too high';
    }
    if (!note.trim()) {
      newErrors.description = 'Add a note';
    } else if (note.trim().length > 80) {
      newErrors.description = `${note.trim().length}/80 characters`;
    }
    const selectedDate = new Date(date + 'T12:00:00');
    const oneYearFuture = new Date();
    oneYearFuture.setFullYear(oneYearFuture.getFullYear() + 1);
    if (selectedDate > oneYearFuture) {
      newErrors.date = 'Date is too far in the future';
    }
    dispatch({ type: 'SET_ERRORS', errors: newErrors });
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    onSubmit({
      description: note.trim(),
      amount: parseFloat(amount),
      category,
      date: new Date(date + 'T12:00:00').toISOString(),
      type,
      is_recurring: false,
    });
  };

  function handleDragEnd(_: unknown, info: PanInfo) {
    const shouldDismiss =
      info.velocity.y > DISMISS_VELOCITY ||
      (info.offset.y > DISMISS_DISTANCE && info.velocity.y >= 0);
    if (shouldDismiss) {
      animate(y, SHEET_HEIGHT, { ...SPRING_CLOSE, onComplete: onClose });
    } else {
      animate(y, 0, SPRING_SNAP);
    }
  }

  const canSave = note.trim().length > 0 && !!amount && parseFloat(amount) > 0;

  const formatDateLabel = (dateStr: string) => {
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
      {/* Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <m.div
            key="backdrop"
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={triggerClose}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Sheet */}
      <m.div
        drag="y"
        dragControls={dragControls}
        dragListener={false}
        dragConstraints={{ top: 0 }}
        dragElastic={{ top: 0.05, bottom: 0 }}
        dragMomentum={false}
        onDragEnd={handleDragEnd}
        aria-hidden={!isOpen}
        aria-modal={isOpen}
        role="dialog"
        className={[
          'fixed bottom-0 left-0 right-0 z-50 mx-auto flex flex-col',
          'bg-[#f5f5f5] dark:bg-[#0f0f0f] font-sans',
          'max-w-[390px] h-[600px] rounded-t-[28px] overflow-hidden',
          'border-t border-black/8 dark:border-white/8',
          isOpen ? 'pointer-events-auto visible' : 'pointer-events-none invisible',
        ].join(' ')}
        style={{ y }}
      >
        {/* Drag Handle */}
        <div
          onPointerDown={(e) => dragControls.start(e)}
          className="flex justify-center pt-3 pb-2 shrink-0"
          style={{ touchAction: 'none', cursor: 'grab' }}
        >
          <div className="w-9 h-1 rounded-full bg-black/15 dark:bg-white/15" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 pb-3 shrink-0">
          <span className="text-[#0a0a0a] dark:text-white text-base font-bold tracking-tight">
            {mode === 'edit'
              ? (type === 'income' ? 'Edit income' : 'Edit expense')
              : (type === 'income' ? 'New income' : 'New expense')}
          </span>
          <button
            onClick={handleSave}
            disabled={isLoading || !canSave}
            className={[
              'text-base font-semibold transition-opacity rounded-full px-4 py-1.5',
              'bg-[#0a0a0a] text-white dark:bg-white dark:text-[#0a0a0a]',
              !canSave || isLoading ? 'opacity-35 cursor-not-allowed' : 'opacity-100',
            ].join(' ')}
          >
            {isLoading ? 'Saving…' : 'Save'}
          </button>
        </div>

        {/* Type Tabs */}
        <div className="flex px-5 pb-4 gap-2 shrink-0">
          {(['expense', 'income'] as ExpenseType[]).map((t) => {
            const isActive = type === t;
            return (
              <button
                key={t}
                onClick={() => dispatch({ type: 'SET_TYPE', expenseType: t })}
                className={[
                  'rounded-full px-4 py-1.5 text-sm capitalize transition-colors border',
                  isActive
                    ? 'bg-[#0a0a0a] text-white border-transparent dark:bg-white/90 dark:text-[#0a0a0a] font-semibold'
                    : 'bg-black/5 dark:bg-white/5 border-black/10 dark:border-white/10 text-black/50 dark:text-white/50',
                ].join(' ')}
              >
                {t}
              </button>
            );
          })}
        </div>

        {/* Amount */}
        <div className="mx-5 mb-1 shrink-0 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/8 dark:border-white/8 p-5">
          <p className="text-[11px] tracking-widest uppercase text-black/30 dark:text-white/30 mb-2 font-medium">
            Amount
          </p>
          <div className="flex items-end">
            <span className="text-[#0a0a0a] dark:text-white text-[44px] font-bold leading-none tracking-[-1px] mr-1">$</span>
            <input
              ref={amountRef}
              type="text"
              inputMode="decimal"
              value={amount}
              onChange={(e) => {
                const normalized = e.target.value.replace(/,/g, '.');
                dispatch({ type: 'SET_AMOUNT', amount: normalized.replace(/[^0-9.]/g, '') });
                if (errors.amount) dispatch({ type: 'CLEAR_ERROR', field: 'amount' });
              }}
              placeholder="0.00"
              className="flex-1 min-w-0 bg-transparent border-none outline-none text-[#0a0a0a] dark:text-white text-[44px] font-bold leading-none tracking-[-1px] tabular-nums placeholder:text-black/20 dark:placeholder:text-white/20"
            />
          </div>
        </div>
        {errors.amount && (
          <p className="mx-5 mb-2 text-[11px] text-red-500/80 dark:text-red-400/80">{errors.amount}</p>
        )}

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-5">

          {/* Category Grid */}
          <div className="pt-1 pb-3">
            <p className="text-[11px] tracking-widest uppercase text-black/30 dark:text-white/30 mb-2 font-medium">
              Category
            </p>
            <div className="grid grid-cols-3 gap-2">
              {CATEGORIES.map((cat) => {
                const Icon = categoryIcons[cat];
                const isSelected = category === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => dispatch({ type: 'SET_CATEGORY', category: cat })}
                    className={[
                      'flex flex-col items-center justify-center gap-1.5 px-2 py-2.5 rounded-xl transition-colors border',
                      isSelected
                        ? 'bg-[#0a0a0a] text-white border-transparent dark:bg-white/90 dark:text-[#0a0a0a]'
                        : 'bg-black/5 dark:bg-white/5 border-black/10 dark:border-white/10 text-[#0a0a0a] dark:text-white hover:bg-black/8 dark:hover:bg-white/8',
                    ].join(' ')}
                  >
                    <Icon size={18} />
                    <span className="text-[11px] font-medium">
                      {CATEGORY_CONFIG[cat].label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Date + Note in a glass card */}
          <div className={[
            'rounded-2xl bg-black/5 dark:bg-white/5 border overflow-hidden mb-1',
            errors.date || errors.description
              ? 'border-red-500/40 dark:border-red-400/40'
              : 'border-black/8 dark:border-white/8',
          ].join(' ')}>
            {/* Date row */}
            <button
              type="button"
              className="flex w-full items-center px-4 h-12 cursor-pointer text-left"
              onClick={openDatePicker}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDatePicker(); } }}
            >
              <Calendar size={16} className="text-black/40 dark:text-white/40 mr-2.5 flex-shrink-0" />
              <span className="text-black/50 dark:text-white/50 text-[13px] flex-1">Date</span>
              <span className="text-[#0a0a0a] dark:text-white text-[13px]">{formatDateLabel(date)}</span>
              <span className="text-black/40 dark:text-white/40 text-lg ml-1 leading-none">›</span>
              <input
                ref={dateInputRef}
                type="date"
                value={date}
                onChange={(e) => {
                  dispatch({ type: 'SET_DATE', date: e.target.value });
                  if (errors.date) dispatch({ type: 'CLEAR_ERROR', field: 'date' });
                }}
                className="sr-only"
                aria-label="Select date"
                tabIndex={-1}
              />
            </button>

            <div className="h-px bg-black/8 dark:bg-white/8 mx-4" />

            {/* Note row */}
            <div className="flex items-center px-4 h-12">
              <FileEdit size={16} className="text-black/40 dark:text-white/40 mr-2.5 flex-shrink-0" />
              <input
                type="text"
                value={note}
                onChange={(e) => {
                  dispatch({ type: 'SET_NOTE', note: e.target.value });
                  if (errors.description) dispatch({ type: 'CLEAR_ERROR', field: 'description' });
                }}
                placeholder="Add a note…"
                className="flex-1 bg-transparent border-none outline-none text-[#0a0a0a] dark:text-white text-[13px] placeholder:text-black/30 dark:placeholder:text-white/30"
              />
            </div>
          </div>
          {(errors.date || errors.description) && (
            <p className="mb-3 text-[11px] text-red-500/80 dark:text-red-400/80">
              {errors.date ?? errors.description}
            </p>
          )}

        </div>
      </m.div>
    </>
  );
}
