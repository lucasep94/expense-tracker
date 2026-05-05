'use client';

import { useId } from 'react';

interface SparklineChartProps {
  points?: number[];
  width?: number;
  height?: number;
  accent?: string;
}

export function SparklineChart({
  points = [],
  width = 276,
  height = 56,
  accent = 'var(--color-accent)',
}: SparklineChartProps) {
  const gradId = useId();

  if (points.length < 2) {
    return <svg width={width} height={height} style={{ display: 'block' }} />;
  }

  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;
  const padTop = height * 0.075;
  const padBottom = height * 0.075;
  const usableHeight = height - padTop - padBottom;

  const coords = points.map((val, i) => {
    const x = (i / (points.length - 1)) * width;
    const y = padTop + (1 - (val - min) / range) * usableHeight;
    return { x, y };
  });

  const linePath = coords.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ');
  const closedPath = `${linePath} L${width},${height} L0,${height} Z`;

  const lastPoint = coords[coords.length - 1];

  return (
    <svg
      width={width}
      height={height}
      style={{ display: 'block', overflow: 'visible' }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={accent} stopOpacity="0.2" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={closedPath} fill={`url(#${gradId})`} />
      <path
        d={linePath}
        stroke={accent}
        strokeWidth="1.8"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={lastPoint.x.toFixed(2)} cy={lastPoint.y.toFixed(2)} r="3" fill={accent} />
    </svg>
  );
}
