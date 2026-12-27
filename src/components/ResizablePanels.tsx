'use client';

import { useId, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent, ReactNode } from 'react';
import { isRtl } from '../direction.js';

export interface ResizablePanel {
  id: string;
  content: ReactNode;
  /** Smallest size in percent of the container. Defaults to 10. */
  minSize?: number;
}

export interface ResizablePanelsProps {
  panels: ResizablePanel[];
  /** Side by side (`horizontal`, default) or stacked (`vertical`). */
  direction?: 'horizontal' | 'vertical';
  /** Initial sizes in percent, one per panel. Defaults to equal shares. */
  defaultSizes?: number[];
  /** Fired while dragging or using the keyboard, with the sizes in percent. */
  onSizesChange?: (sizes: number[]) => void;
  /** Accessible name prefix for the handles, e.g. "Resize sidebar and editor". */
  handleLabel?: string;
  className?: string;
}

const STEP = 2;
const BIG_STEP = 10;

export function ResizablePanels({
  panels,
  direction = 'horizontal',
  defaultSizes,
  onSizesChange,
  handleLabel = 'Resize panels',
  className = '',
}: ResizablePanelsProps) {
  const uid = useId();
  const box = useRef<HTMLDivElement>(null);
  const [sizes, setSizes] = useState<number[]>(() =>
    defaultSizes && defaultSizes.length === panels.length ? defaultSizes : panels.map(() => 100 / panels.length),
  );
  const horizontal = direction === 'horizontal';

  // Move the border between panel i and i+1 to `first` percent for panel i, within both minimums.
  const setPair = (base: number[], i: number, first: number) => {
    const total = (base[i] as number) + (base[i + 1] as number);
    const lo = panels[i]?.minSize ?? 10;
    const hi = total - (panels[i + 1]?.minSize ?? 10);
    const next = base.slice();
    next[i] = Math.min(Math.max(first, lo), Math.max(lo, hi));
    next[i + 1] = total - (next[i] as number);
    setSizes(next);
    onSizesChange?.(next);
  };

  const onKey = (i: number) => (e: KeyboardEvent) => {
    const step = e.shiftKey ? BIG_STEP : STEP;
    const cur = sizes[i] as number;
    const rtl = horizontal && isRtl(e.currentTarget as Element);
    const dec = horizontal ? (rtl ? 'ArrowRight' : 'ArrowLeft') : 'ArrowUp';
    const inc = horizontal ? (rtl ? 'ArrowLeft' : 'ArrowRight') : 'ArrowDown';
    let target: number | null = null;
    if (e.key === dec) target = cur - step;
    else if (e.key === inc) target = cur + step;
    else if (e.key === 'Home') target = 0;
    else if (e.key === 'End') target = 100;
    if (target === null) return;
    e.preventDefault();
    setPair(sizes, i, target);
  };

  const onDown = (i: number) => (e: PointerEvent<HTMLDivElement>) => {
    const el = box.current;
    if (!el) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const start = horizontal ? e.clientX : e.clientY;
    const sign = horizontal && isRtl(el) ? -1 : 1;
    const startSizes = sizes;
    const startFirst = sizes[i] as number;
    const move = (ev: globalThis.PointerEvent) => {
      const px = ((horizontal ? ev.clientX : ev.clientY) - start) * sign;
      const len = horizontal ? el.clientWidth : el.clientHeight;
      if (len > 0) setPair(startSizes, i, startFirst + (px / len) * 100);
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  const parts: ReactNode[] = [];
  panels.forEach((p, i) => {
    parts.push(
      <div
        key={p.id}
        id={`${uid}-${p.id}`}
        style={{ flex: `${sizes[i]} 1 0%`, minWidth: 0, minHeight: 0 }}
        className="overflow-auto"
      >
        {p.content}
      </div>,
    );
    if (i < panels.length - 1) {
      const next = panels[i + 1] as ResizablePanel;
      const total = (sizes[i] as number) + (sizes[i + 1] as number);
      const lo = p.minSize ?? 10;
      const hi = total - (next.minSize ?? 10);
      parts.push(
        <div
          key={`${p.id}-handle`}
          role="separator"
          tabIndex={0}
          aria-orientation={horizontal ? 'vertical' : 'horizontal'}
          aria-label={panels.length > 2 ? `${handleLabel} ${i + 1}` : handleLabel}
          aria-controls={`${uid}-${p.id}`}
          aria-valuenow={Math.round(sizes[i] as number)}
          aria-valuemin={Math.round(lo)}
          aria-valuemax={Math.round(hi)}
          onKeyDown={onKey(i)}
          onPointerDown={onDown(i)}
          className={`shrink-0 touch-none bg-ot-border transition-colors hover:bg-navy focus-visible:bg-navy ${
            horizontal ? 'w-1 cursor-col-resize' : 'h-1 cursor-row-resize'
          }`}
        />,
      );
    }
  });

  return (
    <div
      ref={box}
      style={{ display: 'flex', flexDirection: horizontal ? 'row' : 'column' }}
      className={`overflow-hidden rounded-ot-md border border-ot-border bg-ot-surface font-sans text-sm text-ot-text ${className}`}
    >
      {parts}
    </div>
  );
}
