'use client';

import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { EmptyState } from './EmptyState.js';
import { useTweenedNumber } from './useTweenedNumber.js';

export interface LinePoint {
  x: number | string;
  y: number;
}

export interface LineSeries {
  id: string;
  label: string;
  /** CSS color. Defaults cycle through the Omega palette. */
  color?: string;
  points: LinePoint[];
}

export interface LineProps {
  /** Legacy single series. Prefer `series`. */
  points?: LinePoint[];
  series?: LineSeries[];
  width?: number;
  height?: number;
  showArea?: boolean;
  label?: string;
  className?: string;
}

const PALETTE = [
  'var(--ot-navy)',
  'var(--ot-maroon)',
  'var(--ot-info)',
  'var(--ot-warning)',
  'var(--ot-success)',
];

const PAD = 10;

interface Placed {
  x: number;
  y: number;
  sx: string;
  sy: number;
  seriesId: string;
  seriesLabel: string;
  color: string;
  index: number;
}

export function Line({ points, series, width = 320, height = 180, showArea = true, label, className = '' }: LineProps) {
  const all: LineSeries[] = series ?? (points ? [{ id: 'line', label: 'Value', points }] : []);
  const [hidden, setHidden] = useState<string[]>([]);
  const [leaving, setLeaving] = useState<string[]>([]);
  const [hover, setHover] = useState<Placed | null>(null);
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      timers.current.clear();
    },
    [],
  );

  // Hiding plays a fade-out before unmounting; showing remounts with a draw-in.
  // Re-showing mid-fade cancels the pending hide so nothing vanishes unexpectedly.
  const toggle = (id: string) => {
    const pending = timers.current.get(id);
    if (pending) {
      clearTimeout(pending);
      timers.current.delete(id);
    }
    if (hidden.includes(id) || leaving.includes(id)) {
      setHidden((prev) => prev.filter((x) => x !== id));
      setLeaving((prev) => prev.filter((x) => x !== id));
      return;
    }
    setLeaving((prev) => (prev.includes(id) ? prev : [...prev, id]));
    timers.current.set(
      id,
      setTimeout(() => {
        timers.current.delete(id);
        setHidden((prev) => [...prev, id]);
        setLeaving((prev) => prev.filter((x) => x !== id));
      }, 750),
    );
  };
  const visible = all.filter((s) => !hidden.includes(s.id) && s.points.length > 0);
  const multi = all.length > 1;

  // Domain tweens toward the shown series so survivors rescale smoothly
  // instead of teleporting when a sibling is toggled.
  const pool = all.filter((s) => !hidden.includes(s.id) && !leaving.includes(s.id) && s.points.length > 0);
  const poolYs = pool.flatMap((s) => s.points.map((p) => p.y));
  const min = useTweenedNumber(poolYs.length ? Math.min(...poolYs) : 0);
  const max = useTweenedNumber(poolYs.length ? Math.max(...poolYs) : 1);
  const longest = useTweenedNumber(Math.max(...pool.map((s) => s.points.length), 1));

  if (all.length === 0) {
    return <EmptyState title="No data" description="Add points to render the chart." className={className} />;
  }

  const span = max - min || 1;
  const innerW = width - PAD * 2;
  const innerH = height - PAD * 2;
  const step = longest > 1 ? innerW / (longest - 1) : 0;

  const placed: Placed[][] = visible.map((s) => {
    const color = s.color ?? PALETTE[all.findIndex((o) => o.id === s.id) % PALETTE.length];
    return s.points.map((p, i) => ({
      x: PAD + i * step,
      y: PAD + innerH - ((p.y - min) / span) * innerH,
      sx: String(p.x),
      sy: p.y,
      seriesId: s.id,
      seriesLabel: s.label,
      color,
      index: i,
    }));
  });

  return (
    <figure className={`font-sans ${className}`}>
      <div className="relative" dir="ltr">
        <svg
          width="100%"
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={label ?? `Line chart with ${visible.length} series`}
          className="block"
        >
          {[0.25, 0.5, 0.75].map((f) => (
            <line
              key={f}
              x1={PAD}
              x2={width - PAD}
              y1={PAD + innerH * f}
              y2={PAD + innerH * f}
              strokeDasharray="3 4"
              className="stroke-ot-border"
            />
          ))}
          {placed.map((coords, si) => (
            <g
              key={visible[si].id}
              className={leaving.includes(visible[si].id) ? 'ot-chart-fade-out' : undefined}
            >
              {showArea ? (
                <polygon
                  points={`${PAD},${height - PAD} ${coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ')} ${PAD + innerW},${height - PAD}`}
                  style={{ fill: coords[0]?.color, opacity: 0.12 }}
                  className="ot-chart-fade"
                />
              ) : null}
              <polyline
                points={coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ')}
                fill="none"
                strokeWidth={2}
                strokeLinejoin="round"
                pathLength={1}
                style={{ stroke: coords[0]?.color }}
                className="ot-chart-line-draw"
              />
              {coords.map((c) => (
                <circle
                  key={c.index}
                  cx={c.x}
                  cy={c.y}
                  r={5.5}
                  fill="transparent"
                  onMouseEnter={() => setHover(c)}
                  onMouseLeave={() => setHover((h) => (h?.seriesId === c.seriesId && h?.index === c.index ? null : h))}
                >
                  <title>{`${c.seriesLabel} ${c.sx}: ${c.sy}`}</title>
                </circle>
              ))}
              {coords.map((c, ci) => {
                const prev = coords[ci - 1];
                const dx = prev ? c.x - prev.x : 0;
                const dy = prev ? c.y - prev.y : 0;
                const len = Math.hypot(dx, dy) || 1;
                const dist = prev ? 14 : 0;
                return (
                  <circle
                    key={`dot-${c.index}`}
                    cx={c.x}
                    cy={c.y}
                    r={3}
                    pointerEvents="none"
                    style={
                      {
                        fill: c.color,
                        animationDelay: `${Math.min(ci * 60, 420)}ms`,
                        '--ot-dot-dx': `${((-dx / len) * dist).toFixed(1)}px`,
                        '--ot-dot-dy': `${((-dy / len) * dist).toFixed(1)}px`,
                      } as CSSProperties
                    }
                    className="ot-chart-dot-slide"
                  />
                );
              })}
            </g>
          ))}
        </svg>
        {hover ? (
          <div
            role="tooltip"
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[130%] whitespace-nowrap rounded-ot-sm border border-ot-border bg-ot-surface px-2 py-1 text-xs shadow-ot-md"
            style={{ left: `${(hover.x / width) * 100}%`, top: `${(hover.y / height) * 100}%` }}
          >
            <span className="me-1.5 inline-block h-2 w-2 rounded-full" style={{ background: hover.color }} />
            <b>{hover.seriesLabel}</b> {hover.sx}: {hover.sy}
          </div>
        ) : null}
      </div>
      {multi ? (
        <div className="mt-2 flex flex-wrap gap-x-2 gap-y-1.5 text-[13px]">
          {all.map((s) => {
            const off = hidden.includes(s.id) || leaving.includes(s.id);
            const color = s.color ?? PALETTE[all.findIndex((o) => o.id === s.id) % PALETTE.length];
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={!off}
                aria-label={`Toggle ${s.label}`}
                onClick={() => toggle(s.id)}
                className={`inline-flex items-center gap-1.5 rounded-ot-sm px-1.5 py-0.5 transition-opacity ${
                  off ? 'opacity-50' : 'text-ot-muted hover:bg-ot-surface'
                }`}
              >
                <span aria-hidden className="h-3 w-3 rounded-full" style={{ background: color }} />
                {s.label}
              </button>
            );
          })}
        </div>
      ) : null}
    </figure>
  );
}
