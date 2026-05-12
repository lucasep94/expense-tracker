'use client';

import { SparklineChart } from './SparklineChart';

interface BalanceBlockProps {
  amount: number;
  period: string;
  trendDelta?: string;
  trendDirection?: 'up' | 'down';
  sparklinePoints?: number[];
  onPeriodClick?: () => void;
}

const CalendarIcon = () => (
  <svg
    width="11"
    height="11"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="inline-block align-middle mr-1"
    aria-hidden="true"
  >
    <rect x="4" y="5" width="16" height="15" rx="1.5" />
    <path d="M4 10h16M9 3v4M15 3v4" />
  </svg>
);

const TrendUpIcon = () => (
  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="3 17 9 11 13 15 21 7" />
    <polyline points="14 7 21 7 21 14" />
  </svg>
);

const TrendDownIcon = () => (
  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="3 7 9 13 13 9 21 17" />
    <polyline points="14 17 21 17 21 10" />
  </svg>
);

export function BalanceBlock({ amount, period, trendDelta, trendDirection, sparklinePoints, onPeriodClick }: BalanceBlockProps) {
  const formatted = Math.abs(amount).toFixed(2);
  const [intRaw, dec] = formatted.split('.');
  const intStr = Number(intRaw).toLocaleString('en-US');

  // For an expense tracker, less spending is good — invert: a "down" delta in spending is positive (emerald).
  const isPositiveSignal = trendDirection === 'down';

  return (
    <div className="relative rounded-2xl bg-black/5 dark:bg-white/5 border border-black/8 dark:border-white/8 px-5 pt-5 pb-3 overflow-hidden">
      {/* Eyebrow row */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-[11px] tracking-widest uppercase text-black/30 dark:text-white/30 font-medium">
          Balance
        </span>
        {onPeriodClick ? (
          <button
            onClick={onPeriodClick}
            className="text-[11px] text-black/40 dark:text-white/40 flex items-center gap-0.5 hover:text-black/60 dark:hover:text-white/60 transition-colors"
          >
            <CalendarIcon />
            {period}
            <span className="text-[9px] leading-none ml-0.5">▾</span>
          </button>
        ) : (
          <span className="text-[11px] text-black/40 dark:text-white/40 flex items-center">
            <CalendarIcon />
            {period}
          </span>
        )}
      </div>

      {/* Amount row */}
      <div className="flex items-baseline gap-px">
        <span className="text-[18px] font-medium leading-none text-black/40 dark:text-white/40">
          $
        </span>
        <span className="text-[52px] font-bold leading-none tracking-[-2px] tabular-nums text-[#0a0a0a] dark:text-white">
          {intStr}
        </span>
        <span className="text-[18px] leading-none tabular-nums text-black/40 dark:text-white/40">
          .{dec}
        </span>
      </div>

      {/* Sparkline + trend pill */}
      {sparklinePoints && sparklinePoints.length >= 2 && (
        <div className="mt-3 relative text-black/30 dark:text-white/30">
          <SparklineChart points={sparklinePoints} width={310} height={48} />
          {trendDelta && (
            <span
              className={[
                'absolute right-0 -top-1 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                isPositiveSignal
                  ? 'bg-emerald-500/10 dark:bg-emerald-400/10 border-emerald-500/20 dark:border-emerald-400/20 text-emerald-600 dark:text-emerald-400'
                  : 'bg-red-500/10 dark:bg-red-400/10 border-red-500/20 dark:border-red-400/20 text-red-500 dark:text-red-400',
              ].join(' ')}
            >
              {trendDirection === 'down' ? <TrendDownIcon /> : <TrendUpIcon />}
              {trendDelta}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
