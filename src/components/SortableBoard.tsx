'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { GripVertical } from 'lucide-react';
import { isRtl } from '../direction.js';
import { useMessages } from '../messages.js';
import type { SortableItem } from './SortableList.js';

export interface SortableColumn {
  id: string;
  title: string;
  items: SortableItem[];
}

export interface SortableBoardProps {
  columns: SortableColumn[];
  /** Called with the new columns whenever an item moves, inside a column or to another. Keep them in your own state. */
  onChange: (columns: SortableColumn[]) => void;
  /** Accessible name for the whole board. */
  label: string;
  className?: string;
}

function locate(cols: SortableColumn[], id: string): { c: number; i: number } | null {
  for (let c = 0; c < cols.length; c++) {
    const i = (cols[c] as SortableColumn).items.findIndex((x) => x.id === id);
    if (i !== -1) return { c, i };
  }
  return null;
}

/** Returns new columns with item `id` placed in column `toCol` at `toIndex` (counted without the item itself). */
function place(cols: SortableColumn[], id: string, toCol: number, toIndex: number): SortableColumn[] {
  const at = locate(cols, id);
  if (!at) return cols;
  const item = (cols[at.c] as SortableColumn).items[at.i] as SortableItem;
  const next = cols.map((col) => ({ ...col, items: col.items.filter((x) => x.id !== id) }));
  const target = next[toCol] as SortableColumn;
  const idx = Math.max(0, Math.min(toIndex, target.items.length));
  target.items.splice(idx, 0, item);
  return next;
}

export function SortableBoard({ columns, onChange, label, className = '' }: SortableBoardProps) {
  const m = useMessages();
  const boardRef = useRef<HTMLDivElement>(null);
  const [grabbed, setGrabbed] = useState<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  const origin = useRef<SortableColumn[]>(columns);
  const handles = useRef(new Map<string, HTMLButtonElement>());
  // Moving a focused node in the DOM can blur it; that must not end a keyboard grab.
  const reordering = useRef(false);
  const refocus = useRef<string | null>(null);

  // Runs right after React has placed the moved card, before the next key can arrive.
  useLayoutEffect(() => {
    if (refocus.current) {
      handles.current.get(refocus.current)?.focus();
      refocus.current = null;
      reordering.current = false;
    }
  });

  const describe = (cols: SortableColumn[], id: string) => {
    const at = locate(cols, id);
    if (!at) return null;
    const col = cols[at.c] as SortableColumn;
    return { title: col.title, pos: at.i + 1, count: col.items.length };
  };

  const apply = (next: SortableColumn[], item: SortableItem, say: typeof m.boardMoved) => {
    reordering.current = true;
    refocus.current = item.id;
    onChange(next);
    const d = describe(next, item.id);
    if (d) setStatus(say(item.label, d.title, d.pos, d.count));
  };

  const onKey = (item: SortableItem) => (e: KeyboardEvent) => {
    const at = locate(columns, item.id);
    if (!at) return;
    const col = columns[at.c] as SortableColumn;
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (grabbed === item.id) {
        setGrabbed(null);
        setStatus(m.boardDropped(item.label, col.title, at.i + 1, col.items.length));
      } else {
        origin.current = columns;
        setGrabbed(item.id);
        setStatus(m.boardGrabbed(item.label, col.title, at.i + 1, col.items.length));
      }
      return;
    }
    if (grabbed !== item.id) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      setGrabbed(null);
      onChange(origin.current);
      setStatus(m.sortCancelled(item.label));
      return;
    }
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const to = at.i + (e.key === 'ArrowUp' ? -1 : 1);
      if (to < 0 || to >= col.items.length) return;
      apply(place(columns, item.id, at.c, to), item, m.boardMoved);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      const rtl = isRtl(e.currentTarget as Element);
      const step = e.key === 'ArrowRight' ? (rtl ? -1 : 1) : rtl ? 1 : -1;
      const toCol = at.c + step;
      if (toCol < 0 || toCol >= columns.length) return;
      apply(place(columns, item.id, toCol, at.i), item, m.boardMoved);
    }
  };

  const onDown = (item: SortableItem) => (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.focus();
    setDragging(item.id);
    let current = columns;
    const moveTo = (ev: globalThis.PointerEvent) => {
      const cols = Array.from(boardRef.current?.querySelectorAll<HTMLElement>('[data-column]') ?? []);
      if (cols.length === 0) return;
      // The column under the pointer, or the nearest one when it is in a gap.
      let toCol = 0;
      let best = Infinity;
      cols.forEach((el, c) => {
        const r = el.getBoundingClientRect();
        const dist = ev.clientX < r.left ? r.left - ev.clientX : ev.clientX > r.right ? ev.clientX - r.right : 0;
        if (dist < best) {
          best = dist;
          toCol = c;
        }
      });
      const others = Array.from((cols[toCol] as HTMLElement).querySelectorAll<HTMLElement>('[data-item]')).filter(
        (el) => el.dataset.item !== item.id,
      );
      const toIndex = others.filter((el) => {
        const r = el.getBoundingClientRect();
        return ev.clientY > r.top + r.height / 2;
      }).length;
      const at = locate(current, item.id);
      const here = at ? (at.c === toCol ? at.i : -1) : -1;
      if (here !== toIndex) {
        current = place(current, item.id, toCol, toIndex);
        onChange(current);
      }
    };
    const up = () => {
      window.removeEventListener('pointermove', moveTo);
      window.removeEventListener('pointerup', up);
      setDragging(null);
      const d = describe(current, item.id);
      if (d) setStatus(m.boardDropped(item.label, d.title, d.pos, d.count));
    };
    window.addEventListener('pointermove', moveTo);
    window.addEventListener('pointerup', up);
  };

  return (
    <div role="group" aria-label={label} className={className}>
      <div ref={boardRef} className="grid auto-cols-fr grid-flow-col gap-3 font-sans text-sm text-ot-text">
        {columns.map((col) => (
          <section key={col.id} data-column={col.id} className="min-w-0 rounded-ot-lg border border-ot-border bg-ot-surface-2 p-2">
            <h3 className="mb-2 px-1 text-[13px] font-semibold">
              {col.title} <span className="font-normal text-ot-muted">{col.items.length}</span>
            </h3>
            <ul aria-label={col.title} className="m-0 grid min-h-[44px] list-none gap-1.5 p-0">
              {col.items.map((item) => {
                const active = grabbed === item.id || dragging === item.id;
                return (
                  <li
                    key={item.id}
                    data-item={item.id}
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
              {col.items.length === 0 ? (
                <li aria-hidden="true" className="rounded-ot-md border border-dashed border-ot-border px-2 py-2.5 text-center text-xs text-ot-muted">
                  {m.boardEmpty}
                </li>
              ) : null}
            </ul>
          </section>
        ))}
      </div>
      <div role="status" aria-live="polite" className="sr-only">
        {status}
      </div>
    </div>
  );
}
