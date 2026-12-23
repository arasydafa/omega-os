import { cloneElement, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { MouseEvent, ReactElement, ReactNode } from 'react';
import { createPortal } from 'react-dom';

export type PopoverPosition = 'top' | 'bottom' | 'left' | 'right';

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

const GAP = 8;
const EDGE = 8;

/** Viewport coordinates for a fixed panel next to its trigger, flipped and clamped to stay on screen. */
function place(trigger: DOMRect, panel: { w: number; h: number }, position: PopoverPosition) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  let side = position;
  if (side === 'bottom' && trigger.bottom + GAP + panel.h > vh - EDGE && trigger.top - GAP - panel.h >= EDGE) side = 'top';
  else if (side === 'top' && trigger.top - GAP - panel.h < EDGE && trigger.bottom + GAP + panel.h <= vh - EDGE) side = 'bottom';
  let top = trigger.top;
  let left = trigger.left;
  if (side === 'bottom') top = trigger.bottom + GAP;
  else if (side === 'top') top = trigger.top - GAP - panel.h;
  else if (side === 'right') left = trigger.right + GAP;
  else left = trigger.left - GAP - panel.w;
  return {
    top: Math.max(EDGE, Math.min(top, vh - panel.h - EDGE)),
    left: Math.max(EDGE, Math.min(left, vw - panel.w - EDGE)),
  };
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
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      // Capture phase plus stopPropagation: inside a Modal or Drawer, ESC closes only the popover.
      e.stopPropagation();
      setRef.current(false);
      rootRef.current?.querySelector<HTMLElement>('[data-popover-trigger]')?.focus();
    };
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey, true);
    };
  }, [open]);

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
      {open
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
