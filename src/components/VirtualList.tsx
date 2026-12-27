'use client';

import { useState } from 'react';
import type { CSSProperties, ReactNode, RefObject } from 'react';

export interface VirtualListProps<T> {
  items: readonly T[];
  /** Height of every row in px. Rows must all be the same height. */
  itemHeight: number;
  /** Height of the scrolling viewport in px. */
  height: number;
  renderItem: (item: T, index: number) => ReactNode;
  /** Stable key per item. Defaults to the index. */
  getKey?: (item: T, index: number) => string | number;
  /** Extra rows rendered above and below the viewport. */
  overscan?: number;
  /** Accessible name for the list. Required: the scroll area is focusable. */
  label: string;
  /** Ref to the scrolling element, e.g. to set `scrollTop` for "jump to row". */
  scrollRef?: RefObject<HTMLDivElement | null>;
  className?: string;
}

export function VirtualList<T>({
  items,
  itemHeight,
  height,
  renderItem,
  getKey,
  overscan = 4,
  label,
  scrollRef,
  className = '',
}: VirtualListProps<T>) {
  const [top, setTop] = useState(0);
  const count = items.length;
  const first = Math.max(0, Math.floor(top / itemHeight) - overscan);
  const last = Math.min(count - 1, Math.ceil((top + height) / itemHeight) + overscan);
  const rows: ReactNode[] = [];
  for (let i = first; i <= last; i++) {
    const style: CSSProperties = { position: 'absolute', top: i * itemHeight, left: 0, right: 0, height: itemHeight };
    rows.push(
      <div
        key={getKey ? getKey(items[i] as T, i) : i}
        role="listitem"
        aria-setsize={count}
        aria-posinset={i + 1}
        style={style}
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
      <div style={{ height: count * itemHeight, position: 'relative' }}>{rows}</div>
    </div>
  );
}
