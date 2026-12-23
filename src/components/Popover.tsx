import { cloneElement, useEffect, useId, useRef, useState } from 'react';
import type { MouseEvent, ReactElement, ReactNode } from 'react';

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

const POSITIONS: Record<PopoverPosition, string> = {
  top: 'bottom-[calc(100%+8px)] left-0',
  bottom: 'top-[calc(100%+8px)] left-0',
  left: 'right-[calc(100%+8px)] top-0',
  right: 'left-[calc(100%+8px)] top-0',
};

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
  const [inner, setInner] = useState(defaultOpen);
  const open = openProp ?? inner;

  const set = (next: boolean) => {
    if (openProp === undefined) setInner(next);
    onOpenChange?.(next);
  };
  const setRef = useRef(set);
  setRef.current = set;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: globalThis.MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setRef.current(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setRef.current(false);
      rootRef.current?.querySelector<HTMLElement>('[data-popover-trigger]')?.focus();
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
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
      {open ? (
        <div
          id={panelId}
          role="dialog"
          aria-label={label}
          className={`absolute z-ot-dropdown min-w-[200px] max-w-[320px] rounded-ot-md border border-ot-border bg-ot-surface p-3 font-sans text-sm text-ot-text shadow-ot-md ot-anim-fade-in ${POSITIONS[position]} ${className}`}
        >
          {children}
        </div>
      ) : null}
    </span>
  );
}
