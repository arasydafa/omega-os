'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, ReactNode, RefObject } from 'react';

export interface VirtualListProps<T> {
  items: readonly T[];
  /**
   * Row height in px: one number for equal rows, or a function when each row's height is known.
   * With `measure` it is only the estimate used before a row has been rendered.
   */
  itemHeight: number | ((index: number, item: T) => number);
  /** Height of the scrolling viewport in px. */
  height: number;
  renderItem: (item: T, index: number) => ReactNode;
  /** Stable key per item. Defaults to the index. Pass it with `measure` when items can be reordered or removed. */
  getKey?: (item: T, index: number) => string | number;
  /** Measure rows as they render (for text that wraps, images, expanding rows) instead of trusting `itemHeight`. */
  measure?: boolean;
  /** Extra rows rendered above and below the viewport. */
  overscan?: number;
  /** Accessible name for the list. Required: the scroll area is focusable. */
  label: string;
  /** Ref to the scrolling element, e.g. to set `scrollTop` for "jump to row". */
  scrollRef?: RefObject<HTMLDivElement | null>;
  className?: string;
}

/** Index of the last offset that is <= y (offsets has length n + 1, ascending). */
function indexAt(offsets: number[], y: number): number {
  let lo = 0;
  let hi = offsets.length - 2;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if ((offsets[mid] as number) <= y) lo = mid;
    else hi = mid - 1;
  }
  return Math.max(0, lo);
}

export function VirtualList<T>({
  items,
  itemHeight,
  height,
  renderItem,
  getKey,
  measure = false,
  overscan = 4,
  label,
  scrollRef,
  className = '',
}: VirtualListProps<T>) {
  const [top, setTop] = useState(0);
  const [version, setVersion] = useState(0);
  const count = items.length;
  // Read through a ref so an inline getKey does not rebuild the offsets on every render.
  const getKeyRef = useRef(getKey);
  getKeyRef.current = getKey;
  const hasKey = !!getKey;
  const keyOf = (i: number): string | number => (getKey ? getKey(items[i] as T, i) : i);
  const measured = useRef(new Map<string, number>());
  const rows = useRef(new Map<number, HTMLElement>());
  const observer = useRef<ResizeObserver | null>(null);

  // Offsets: offsets[i] is where row i starts, offsets[count] is the total height.
  const offsets = useMemo(() => {
    const out = new Array<number>(count + 1);
    out[0] = 0;
    for (let i = 0; i < count; i++) {
      const known = measure ? measured.current.get(String(getKeyRef.current ? getKeyRef.current(items[i] as T, i) : i)) : undefined;
      const h = known ?? (typeof itemHeight === 'function' ? itemHeight(i, items[i] as T) : itemHeight);
      out[i + 1] = (out[i] as number) + h;
    }
    return out;
    // `version` stands for the measurements, which live in a ref.
  }, [items, itemHeight, measure, hasKey, count, version]);

  useEffect(() => {
    if (!measure || typeof ResizeObserver === 'undefined') return;
    const read = (el: HTMLElement) => {
      const id = el.dataset.key as string;
      const h = el.offsetHeight;
      if (h > 0 && measured.current.get(id) !== h) {
        measured.current.set(id, h);
        return true;
      }
      return false;
    };
    const obs = new ResizeObserver((entries) => {
      let changed = false;
      for (const e of entries) if (read(e.target as HTMLElement)) changed = true;
      if (changed) setVersion((v) => v + 1);
    });
    observer.current = obs;
    let changed = false;
    rows.current.forEach((el) => {
      obs.observe(el);
      if (read(el)) changed = true;
    });
    if (changed) setVersion((v) => v + 1);
    return () => {
      obs.disconnect();
      observer.current = null;
    };
  }, [measure, items, hasKey]);

  const first = count === 0 ? 0 : Math.max(0, indexAt(offsets, top) - overscan);
  const last = count === 0 ? -1 : Math.min(count - 1, indexAt(offsets, top + height) + overscan);
  const out: ReactNode[] = [];
  for (let i = first; i <= last; i++) {
    const style: CSSProperties = {
      position: 'absolute',
      top: offsets[i] as number,
      left: 0,
      right: 0,
      height: measure ? undefined : (offsets[i + 1] as number) - (offsets[i] as number),
    };
    const key = keyOf(i);
    out.push(
      <div
        key={key}
        role="listitem"
        aria-setsize={count}
        aria-posinset={i + 1}
        data-index={i}
        data-key={String(key)}
        style={style}
        ref={(el) => {
          const prev = rows.current.get(i);
          if (prev && prev !== el) observer.current?.unobserve(prev);
          if (el) {
            rows.current.set(i, el);
            if (measure) observer.current?.observe(el);
          } else rows.current.delete(i);
        }}
      >
        {renderItem(items[i] as T, i)}
      </div>,
    );
  }
  return (
    <div
      ref={scrollRef}
      role="list"
      aria-label={label}
      tabIndex={0}
      onScroll={(e) => setTop(e.currentTarget.scrollTop)}
      style={{ height, overflowY: 'auto', position: 'relative' }}
      className={`rounded-ot-md border border-ot-border bg-ot-surface font-sans text-sm text-ot-text ${className}`}
    >
      <div style={{ height: offsets[count] as number, position: 'relative' }}>{out}</div>
    </div>
  );
}
