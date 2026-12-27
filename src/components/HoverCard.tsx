'use client';

import { cloneElement, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { ReactElement, ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useEscapeLayer } from '../overlay.js';
import { place } from '../position.js';
import type { PopoverPosition } from '../position.js';

export interface HoverCardProps {
  /** The element that opens the card, usually a link or avatar. It must be focusable (a link or button). */
  trigger: ReactElement<Record<string, unknown>>;
  /** Preview content. Supplementary only: everything in it must also be reachable without hovering. */
  children: ReactNode;
  position?: PopoverPosition;
  /** Delay before opening, in ms. */
  openDelay?: number;
  /** Delay before closing, in ms. Lets the pointer travel from the trigger to the card. */
  closeDelay?: number;
  className?: string;
}

export function HoverCard({
  trigger,
  children,
  position = 'bottom',
  openDelay = 300,
  closeDelay = 150,
  className = '',
}: HoverCardProps) {
  const cardId = useId();
  const rootRef = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [open, setOpen] = useState(false);
  const [inModal, setInModal] = useState(false);

  const clear = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  const show = () => {
    clear();
    timer.current = setTimeout(() => setOpen(true), openDelay);
  };
  const hide = () => {
    clear();
    timer.current = setTimeout(() => setOpen(false), closeDelay);
  };
  useEffect(() => clear, []);

  useLayoutEffect(() => {
    if (!open) return;
    const root = rootRef.current;
    const panel = panelRef.current;
    if (!root || !panel) return;
    setInModal(!!root.closest('[aria-modal="true"]'));
    const update = () => {
      const rect = root.getBoundingClientRect();
      const { top, left } = place(rect, { w: panel.offsetWidth, h: panel.offsetHeight }, position);
      panel.style.top = `${top}px`;
      panel.style.left = `${left}px`;
    };
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [open, position]);

  useEscapeLayer(open, () => {
    clear();
    setOpen(false);
  });

  // Touch has no hover: a tap must follow the link, not open a card.
  const onPointerEnter = (e: React.PointerEvent) => {
    if (e.pointerType !== 'touch') show();
  };
  const leftTo = (e: React.FocusEvent) => {
    const next = e.relatedTarget as Node | null;
    return !!next && (rootRef.current?.contains(next) || panelRef.current?.contains(next));
  };

  const wired = cloneElement(trigger, { 'aria-describedby': open ? cardId : undefined });

  return (
    <span
      ref={rootRef}
      className="relative inline-flex"
      onPointerEnter={onPointerEnter}
      onPointerLeave={hide}
      onFocus={show}
      onBlur={(e) => {
        if (!leftTo(e)) hide();
      }}
    >
      {wired}
      {open && typeof document !== 'undefined'
        ? createPortal(
            <div
              ref={panelRef}
              id={cardId}
              style={{ position: 'fixed', top: 0, left: 0 }}
              onPointerEnter={clear}
              onPointerLeave={hide}
              onFocus={clear}
              onBlur={(e) => {
                if (!leftTo(e)) hide();
              }}
              className={`${inModal ? 'z-ot-modal' : 'z-ot-dropdown'} w-[280px] max-w-[calc(100vw-16px)] rounded-ot-md border border-ot-border bg-ot-surface p-3 font-sans text-sm text-ot-text shadow-ot-md ot-anim-fade-in ${className}`}
            >
              {children}
            </div>,
            document.body,
          )
        : null}
    </span>
  );
}
