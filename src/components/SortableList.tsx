'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent, ReactNode } from 'react';
import { GripVertical } from 'lucide-react';
import { useMessages } from '../messages.js';

export interface SortableItem {
  id: string;
  /** Plain-text name, used for the handle's label and the screen reader announcements. */
  label: string;
  content: ReactNode;
}

export interface SortableListProps {
  items: SortableItem[];
  /** Called with the new order whenever an item moves. Keep the order in your own state. */
  onReorder: (items: SortableItem[]) => void;
  /** Accessible name for the list. */
  label: string;
  className?: string;
}

function move<T>(list: T[], from: number, to: number): T[] {
  const next = list.slice();
  const [it] = next.splice(from, 1);
  next.splice(to, 0, it as T);
  return next;
}

export function SortableList({ items, onReorder, label, className = '' }: SortableListProps) {
  const m = useMessages();
  const listRef = useRef<HTMLUListElement>(null);
  const [grabbed, setGrabbed] = useState<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  const origin = useRef<SortableItem[]>(items);
  const handles = useRef(new Map<string, HTMLButtonElement>());
  // Moving a focused node in the DOM can blur it; that must not end a keyboard grab.
  const reordering = useRef(false);
  const refocus = useRef<string | null>(null);

  // Runs right after React has placed the moved row, before the next key can arrive.
  useLayoutEffect(() => {
    if (refocus.current) {
      handles.current.get(refocus.current)?.focus();
      refocus.current = null;
      reordering.current = false;
    }
  });

  const index = (id: string) => items.findIndex((i) => i.id === id);
  const apply = (next: SortableItem[], id: string, text: (pos: number) => string, focus = false) => {
    reordering.current = focus;
    if (focus) refocus.current = id; // keep keyboard focus on the moved handle after React re-orders the rows
    onReorder(next);
    setStatus(text(next.findIndex((i) => i.id === id) + 1));
  };

  const onKey = (item: SortableItem) => (e: KeyboardEvent) => {
    const i = index(item.id);
    const count = items.length;
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (grabbed === item.id) {
        setGrabbed(null);
        setStatus(m.sortDropped(item.label, i + 1, count));
      } else {
        origin.current = items;
        setGrabbed(item.id);
        setStatus(m.sortGrabbed(item.label, i + 1, count));
      }
    } else if (grabbed === item.id && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault();
      const to = e.key === 'ArrowUp' ? i - 1 : i + 1;
      if (to < 0 || to >= count) return;
      apply(move(items, i, to), item.id, (pos) => m.sortMoved(item.label, pos, count), true);
    } else if (grabbed === item.id && e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      setGrabbed(null);
      onReorder(origin.current);
      setStatus(m.sortCancelled(item.label));
    }
  };

  const onDown = (item: SortableItem) => (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.focus();
    setDragging(item.id);
    let current = items;
    const rowsBox = () => Array.from(listRef.current?.children ?? []).map((r) => r.getBoundingClientRect());
    const moveTo = (ev: globalThis.PointerEvent) => {
      const rects = rowsBox();
      let target = rects.findIndex((r) => ev.clientY < r.top + r.height / 2);
      if (target === -1) target = rects.length - 1;
      const from = current.findIndex((x) => x.id === item.id);
      if (target !== from) {
        current = move(current, from, target);
        onReorder(current);
      }
    };
    const up = () => {
      window.removeEventListener('pointermove', moveTo);
      window.removeEventListener('pointerup', up);
      setDragging(null);
      const pos = current.findIndex((x) => x.id === item.id) + 1;
      setStatus(m.sortDropped(item.label, pos, current.length));
    };
    window.addEventListener('pointermove', moveTo);
    window.addEventListener('pointerup', up);
  };

  return (
    <>
      <ul ref={listRef} aria-label={label} className={`m-0 grid list-none gap-1.5 p-0 font-sans text-sm text-ot-text ${className}`}>
        {items.map((item) => {
          const active = grabbed === item.id || dragging === item.id;
          return (
            <li
              key={item.id}
              className={`flex items-center gap-2 rounded-ot-md border bg-ot-surface px-2 py-2 ${
                active ? 'border-navy shadow-ot-md' : 'border-ot-border'
              }`}
            >
              <button
                type="button"
                ref={(el) => {
                  if (el) handles.current.set(item.id, el);
                  else handles.current.delete(item.id);
                }}
                aria-label={m.reorder(item.label)}
                aria-pressed={grabbed === item.id}
                onKeyDown={onKey(item)}
                onPointerDown={onDown(item)}
                onBlur={() => {
                  if (grabbed === item.id && !reordering.current) setGrabbed(null);
                }}
                className="inline-flex h-7 w-7 shrink-0 cursor-grab touch-none items-center justify-center rounded-ot-sm text-ot-muted hover:text-ot-text active:cursor-grabbing"
              >
                <GripVertical size={16} aria-hidden="true" />
              </button>
              <div className="min-w-0 flex-1">{item.content}</div>
            </li>
          );
        })}
      </ul>
      <div role="status" aria-live="polite" className="sr-only">
        {status}
      </div>
    </>
  );
}
