'use client';

import { cloneElement, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { MouseEvent, ReactElement, ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useEscapeLayer } from '../overlay.js';
import { place } from '../position.js';
import type { PopoverPosition } from '../position.js';

export type { PopoverPosition } from '../position.js';

export interface PopoverProps {
  /** The element that toggles the popover, e.g. a Button. It receives aria props and the click handler. */
  trigger: ReactElement<Record<string, unknown>>;
  /** Panel content: any interactive or rich content (unlike Tooltip). */
  children: ReactNode;
  position?: PopoverPosition;
  /** Accessible name for the panel. */
  label?: string;
  /** Controlled open state. Omit for uncontrolled. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

export function Popover({
  trigger,
  children,
  position = 'bottom',
  label,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  className = '',
}: PopoverProps) {
  const panelId = useId();
  const rootRef = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [inModal, setInModal] = useState(false);
  const [inner, setInner] = useState(defaultOpen);
  const open = openProp ?? inner;

  const set = (next: boolean) => {
    if (openProp === undefined) setInner(next);
    onOpenChange?.(next);
  };
  const setRef = useRef(set);
  setRef.current = set;

  // Rendered in a portal with fixed coordinates so no ancestor's overflow can clip the panel.
  // Runs before paint, so the panel never flashes at the wrong spot.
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
      // The panel is clamped to the viewport, so hide it once its trigger has scrolled away.
      const gone = rect.height > 0 && (rect.bottom < 0 || rect.top > window.innerHeight);
      panel.style.visibility = gone ? 'hidden' : 'visible';
    };
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [open, position]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: globalThis.MouseEvent) => {
      const t = e.target as Node;
      if (!rootRef.current?.contains(t) && !panelRef.current?.contains(t)) setRef.current(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => {
      document.removeEventListener('mousedown', onDown);
    };
  }, [open]);

  useEscapeLayer(open, () => {
    setRef.current(false);
    rootRef.current?.querySelector<HTMLElement>('[data-popover-trigger]')?.focus();
  });

  const triggerProps = trigger.props;
  const wired = cloneElement(trigger, {
    'data-popover-trigger': '',
    'aria-haspopup': 'dialog',
    'aria-expanded': open,
    'aria-controls': open ? panelId : undefined,
    onClick: (e: MouseEvent) => {
      (triggerProps.onClick as ((ev: MouseEvent) => void) | undefined)?.(e);
      set(!open);
    },
  });

  return (
    <span ref={rootRef} className="relative inline-flex">
      {wired}
      {open && typeof document !== 'undefined'
        ? createPortal(
            <div
              ref={panelRef}
              id={panelId}
              role="dialog"
              aria-label={label}
              style={{ position: 'fixed', top: 0, left: 0 }}
              className={`${inModal ? 'z-ot-modal' : 'z-ot-dropdown'} min-w-[200px] max-w-[min(320px,calc(100vw-16px))] rounded-ot-md border border-ot-border bg-ot-surface p-3 font-sans text-sm text-ot-text shadow-ot-md ot-anim-fade-in ${className}`}
            >
              {children}
            </div>,
            document.body,
          )
        : null}
    </span>
  );
}
