'use client';

import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, MouseEvent, ReactNode } from 'react';
import { useEscapeLayer } from '../overlay.js';

export interface ContextMenuItem {
  label: ReactNode;
  /** Leading icon (14px). Use lucide-react, never emoji. */
  icon?: ReactNode;
  /** Maroon text for destructive actions. */
  danger?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
}

export interface ContextMenuProps {
  /** The region that opens the menu on right click (or Shift+F10 / the menu key). */
  children: ReactNode;
  items: ContextMenuItem[];
  label?: string;
  className?: string;
}

export function ContextMenu({ children, items, label = 'Context menu', className = '' }: ContextMenuProps) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const returnRef = useRef<HTMLElement | null>(null);
  const open = pos !== null;

  const rows = () =>
    Array.from(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])') ?? []);

  const close = (restore = true) => {
    setPos(null);
    if (restore) returnRef.current?.focus?.();
  };

  useEffect(() => {
    if (open) rows()[0]?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: globalThis.MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setPos(null);
    };
    const dismiss = () => setPos(null);
    document.addEventListener('mousedown', onDown);
    window.addEventListener('scroll', dismiss, true);
    window.addEventListener('resize', dismiss);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('scroll', dismiss, true);
      window.removeEventListener('resize', dismiss);
    };
  }, [open]);

  useEscapeLayer(open, () => close());

  const onContextMenu = (e: MouseEvent) => {
    e.preventDefault();
    returnRef.current = e.currentTarget as HTMLElement;
    setPos({ x: e.clientX, y: e.clientY });
  };

  const onRegionKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
      e.preventDefault();
      const r = e.currentTarget.getBoundingClientRect();
      returnRef.current = e.currentTarget;
      setPos({ x: r.left + 16, y: r.top + 16 });
    }
  };

  const onMenuKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      close();
      return;
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
    const list = rows();
    if (list.length === 0) return;
    const at = list.indexOf(document.activeElement as HTMLElement);
    let next: number;
    if (e.key === 'ArrowDown') next = (at + 1) % list.length;
    else if (e.key === 'ArrowUp') next = (at - 1 + list.length) % list.length;
    else if (e.key === 'Home') next = 0;
    else next = list.length - 1;
    e.preventDefault();
    list[next]?.focus();
  };

  const pick = (item: ContextMenuItem) => {
    if (item.disabled) return;
    close();
    item.onSelect?.();
  };

  // Keep the menu inside the viewport.
  const left = pos ? Math.max(8, Math.min(pos.x, (typeof window === 'undefined' ? pos.x : window.innerWidth) - 232)) : 0;
  const top = pos ? Math.max(8, Math.min(pos.y, (typeof window === 'undefined' ? pos.y : window.innerHeight) - items.length * 36 - 20)) : 0;

  return (
    <div
      tabIndex={0}
      onContextMenu={onContextMenu}
      onKeyDown={onRegionKeyDown}
      className={`outline-none focus-visible:shadow-ot-ring ${className}`}
    >
      {children}
      {open ? (
        <div
          ref={menuRef}
          role="menu"
          aria-label={label}
          onKeyDown={onMenuKeyDown}
          style={{ position: 'fixed', left, top }}
          className="ot-anim-pop-in z-ot-dropdown grid min-w-[220px] gap-0.5 rounded-ot-md border border-ot-border bg-ot-surface p-1.5 shadow-ot-md"
        >
          {items.map((item, i) => (
            <div
              key={i}
              role="menuitem"
              tabIndex={item.disabled ? undefined : -1}
              aria-disabled={item.disabled ? true : undefined}
              onClick={() => pick(item)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  pick(item);
                }
              }}
              className={`flex items-center gap-2 rounded-ot-sm px-2.5 py-2 font-sans text-sm outline-none transition-colors ${
                item.disabled
                  ? 'cursor-not-allowed text-ot-muted opacity-50'
                  : `cursor-pointer hover:bg-ot-surface-2 focus-visible:bg-ot-surface-2 ${item.danger ? 'text-danger' : 'text-ot-text'}`
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
