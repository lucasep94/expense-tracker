'use client';

import { SparklineChart } from './SparklineChart';

interface BalanceBlockProps {
  amount: number;
  period: string;
  trendDelta?: string;
  sparklinePoints?: number[];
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
    style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: 3 }}
    aria-hidden="true"
  >
    <rect x="4" y="5" width="16" height="15" rx="1.5" />
    <path d="M4 10h16M9 3v4M15 3v4" />
  </svg>
);

export function BalanceBlock({ amount, period, trendDelta, sparklinePoints }: BalanceBlockProps) {
  const formatted = Math.abs(amount).toFixed(2);
  const [intRaw, dec] = formatted.split('.');
  const intStr = Number(intRaw).toLocaleString('en-US');

  return (
    <div style={{ paddingTop: 20 }}>
      {/* Eyebrow row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 10,
            color: 'var(--color-muted)',
            letterSpacing: '0.6px',
            textTransform: 'uppercase',
          }}
        >
          Balance
        </span>
        <span style={{ fontSize: 11, color: 'var(--color-muted)' }}>
          <CalendarIcon />
          {period}
        </span>
      </div>

      {/* Amount row */}
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
        <span style={{ fontSize: 16, color: 'var(--color-body)', fontWeight: 400, lineHeight: 1 }}>
          $
        </span>
        <span
          style={{
            fontSize: 36,
            fontWeight: 600,
            letterSpacing: '-1px',
            color: 'var(--color-ink)',
            lineHeight: 1,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {intStr}
        </span>
        <span
          style={{
            fontSize: 16,
            color: 'var(--color-muted)',
            fontWeight: 400,
            lineHeight: 1,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          .{dec}
        </span>
      </div>

      {/* Sparkline */}
      {sparklinePoints && sparklinePoints.length >= 2 && (
        <div style={{ marginTop: 10, position: 'relative' }}>
          <SparklineChart
            points={sparklinePoints}
            width={346}
            height={56}
            accent="var(--color-accent)"
          />
          {trendDelta && (
            <span
              style={{
                position: 'absolute',
                right: 0,
                top: -2,
                fontSize: 11,
                fontWeight: 600,
                color: 'var(--color-accent)',
              }}
            >
              {trendDelta}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
