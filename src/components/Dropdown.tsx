'use client';

import { cloneElement, isValidElement, useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent, ReactElement, ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { useEscapeLayer } from '../overlay.js';

export interface DropdownItemDef {
  label: ReactNode;
  /** Leading icon (14px). Use lucide-react, never emoji. */
  icon?: ReactNode;
  /** Maroon text for destructive actions. */
  danger?: boolean;
  onSelect?: () => void;
  /** Up to three nested flyout levels. Deeper trees hurt usability. */
  children?: DropdownItemDef[];
}

export interface DropdownProps {
  /** Element that toggles the menu. */
  trigger: ReactNode;
  items: DropdownItemDef[];
  label?: string;
  /** Extra classes on the menu panel. */
  className?: string;
}

function ItemRow({
  item,
  onPick,
}: {
  item: DropdownItemDef;
  onPick: (item: DropdownItemDef) => void;
}) {
  const [subOpen, setSubOpen] = useState(false);
  const hasSub = !!item.children?.length;
  return (
    <div
      className="relative"
      onMouseOver={() => hasSub && setSubOpen(true)}
      onMouseOut={(e) => {
        // Close only when the pointer truly left for another element.
        // Synthetic events may carry a null relatedTarget — never close on those.
        const to = e.relatedTarget as Node | null;
        if (hasSub && to instanceof Node && !e.currentTarget.contains(to)) {
          setSubOpen(false);
        }
      }}
    >
      <div
        role="menuitem"
        tabIndex={0}
        onClick={() => {
          if (hasSub) {
            setSubOpen((v) => !v);
            return;
          }
          onPick(item);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (hasSub) setSubOpen((v) => !v);
            else onPick(item);
          }
        }}
        className={`flex cursor-pointer items-center gap-2 rounded-ot-sm px-2.5 py-2 font-sans text-sm outline-none transition-colors hover:bg-ot-surface-2 focus-visible:bg-ot-surface-2 ${
          item.danger ? 'text-danger' : 'text-ot-text'
        }`}
      >
        {item.icon}
        <span>{item.label}</span>
        {hasSub ? <ChevronRight size={14} aria-hidden className="ms-auto text-ot-muted rtl:-scale-x-100" /> : null}
      </div>
      {hasSub && subOpen ? (
        <div
          role="menu"
          aria-label={`${typeof item.label === 'string' ? item.label : 'Submenu'}`}
          className="absolute start-full top-[-6px] z-ot-dropdown grid min-w-[200px] gap-0.5 rounded-ot-md border border-ot-border bg-ot-surface p-1.5 shadow-ot-md"
        >
          {item.children!.map((sub, i) => (
            <ItemRow key={i} item={sub} onPick={onPick} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function Dropdown({ trigger, items, label, className = '' }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const [rendered, setRendered] = useState(false);
  const [closing, setClosing] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  const topItems = () =>
    Array.from(menuRef.current?.querySelectorAll<HTMLElement>(':scope > div > [role="menuitem"]') ?? []);

  // Move focus into the menu when it opens.
  useEffect(() => {
    if (open && rendered) topItems()[0]?.focus();
  }, [open, rendered]);

  const onMenuKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
    const list = topItems();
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

  // Delayed unmount so the exit animation can play.
  useEffect(() => {
    if (open) {
      setRendered(true);
      setClosing(false);
      return;
    }
    if (!rendered) return;
    setClosing(true);
    const t = setTimeout(() => {
      setRendered(false);
      setClosing(false);
    }, 130);
    return () => clearTimeout(t);
  }, [open, rendered]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => {
      document.removeEventListener('mousedown', onDown);
    };
  }, [open]);

  useEscapeLayer(open, () => {
    setOpen(false);
    (triggerRef.current?.firstElementChild as HTMLElement | null)?.focus?.();
  });

  return (
    <div ref={rootRef} className="relative inline-block">
      <div
        ref={triggerRef}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
            e.preventDefault();
            setOpen(true);
          }
        }}
      >
        {isValidElement(trigger)
          ? cloneElement(trigger as ReactElement<Record<string, unknown>>, {
              'aria-haspopup': 'menu',
              'aria-expanded': open,
              'aria-controls': rendered ? menuId : undefined,
            })
          : trigger}
      </div>
      {rendered ? (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label={label ?? 'Menu'}
          onKeyDown={onMenuKeyDown}
          className={`absolute start-0 top-[calc(100%+8px)] z-ot-dropdown grid min-w-[220px] gap-0.5 rounded-ot-md border border-ot-border bg-ot-surface p-1.5 shadow-ot-md ${
            closing ? 'ot-anim-pop-out' : 'ot-anim-pop-in'
          } ${className}`}
        >
          {items.map((item, i) => (
            <ItemRow
              key={i}
              item={item}
              onPick={(picked) => {
                setOpen(false);
                (triggerRef.current?.firstElementChild as HTMLElement | null)?.focus?.();
                picked.onSelect?.();
              }}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
