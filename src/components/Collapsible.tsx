'use client';

import { useId, useState } from 'react';
import type { ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';

export interface CollapsibleProps {
  /** Always-visible heading of the toggle button. */
  title: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: ReactNode;
  className?: string;
}

/** One show/hide region. For several linked sections use Accordion. */
export function Collapsible({ title, open, defaultOpen = false, onOpenChange, children, className = '' }: CollapsibleProps) {
  const id = useId();
  const [inner, setInner] = useState(defaultOpen);
  const isOpen = open !== undefined ? open : inner;
  const toggle = () => {
    const next = !isOpen;
    if (open === undefined) setInner(next);
    onOpenChange?.(next);
  };
  return (
    <div className={className}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={`${id}-panel`}
        onClick={toggle}
        className="flex w-full items-center gap-2 rounded-ot-sm py-1.5 text-start font-sans text-sm font-semibold text-ot-text outline-none transition-shadow focus-visible:shadow-ot-ring"
      >
        <span aria-hidden className="inline-flex shrink-0 rtl:-scale-x-100">
          <ChevronRight size={16} className={`text-ot-muted transition-transform ${isOpen ? 'rotate-90' : ''}`} />
        </span>
        <span className="min-w-0 flex-1">{title}</span>
      </button>
      {isOpen ? (
        <div id={`${id}-panel`} className="pb-1 ps-6 pt-1 font-sans text-sm text-ot-muted">
          {children}
        </div>
      ) : null}
    </div>
  );
}
