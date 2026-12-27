'use client';

import { useMessages } from '../messages.js';
import { useEffect, useId, useRef, useState } from 'react';
import type { ReactNode, RefObject } from 'react';
import { createPortal } from 'react-dom';
import { useEscapeLayer, useScrollLock } from '../overlay.js';
import { X } from 'lucide-react';

export type DrawerSide = 'left' | 'right';

export type DrawerSize = 'sm' | 'md' | 'lg';

const DRAWER_WIDTH: Record<DrawerSize, string> = { sm: 'max-w-xs', md: 'max-w-sm', lg: 'max-w-lg' };

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  /** Also called with `false` when the drawer asks to close, the same shape as Popover and Collapsible. */
  onOpenChange?: (open: boolean) => void;
  /** Extra classes on the panel. */
  className?: string;
  title: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  side?: DrawerSide;
  icon?: ReactNode;
  /** Panel width: 'sm' 320px, 'md' 384px (default), 'lg' 512px. */
  size?: DrawerSize;
  /** Element to focus on open instead of the panel, same as Modal. */
  initialFocusRef?: RefObject<HTMLElement | null>;
  /** Use 'alertdialog' for a drawer that demands a decision. Defaults to 'dialog'. */
  role?: 'dialog' | 'alertdialog';
}

function focusables(root: HTMLElement): HTMLElement[] {
  return Array.from(
    root.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  );
}

export function Drawer({
  open,
  onClose: onCloseProp,
  onOpenChange,
  title,
  children,
  footer,
  side = 'right',
  icon,
  size = 'md',
  initialFocusRef,
  role = 'dialog',
  className = '',
}: DrawerProps) {
  const onClose = () => {
    onCloseProp();
    onOpenChange?.(false);
  };
  const m = useMessages();
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const prevFocus = useRef<Element | null>(null);
  // Latest onClose without making the focus effect depend on its identity.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const [rendered, setRendered] = useState(open);
  const [closing, setClosing] = useState(false);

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
    }, 300);
    return () => clearTimeout(t);
  }, [open, rendered]);

  useEffect(() => {
    if (!rendered) return;
    prevFocus.current = document.activeElement;
    (initialFocusRef?.current ?? panelRef.current)?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || !panelRef.current) return;
      const items = focusables(panelRef.current);
      if (items.length === 0) {
        e.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      (prevFocus.current as HTMLElement | null)?.focus?.();
    };
  }, [rendered]);

  useEscapeLayer(rendered && !closing, () => onCloseRef.current());
  useScrollLock(rendered);

  if (!rendered || typeof document === 'undefined') return null;

  const slideIn = side === 'right' ? 'ot-drawer-in-right' : 'ot-drawer-in-left';
  const slideOut = side === 'right' ? 'ot-drawer-out-right' : 'ot-drawer-out-left';

  return createPortal(
    <div
      className={`fixed inset-0 z-ot-modal bg-black/50 backdrop-blur-[4px] ${
        closing ? 'ot-anim-fade-out' : 'ot-anim-fade-in'
      }`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role={role}
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`absolute inset-y-0 flex w-full ${DRAWER_WIDTH[size]} flex-col overflow-hidden border-ot-border bg-ot-surface font-sans outline-none shadow-ot-lg ${
          side === 'right' ? 'right-0 border-l' : 'left-0 border-r'
        } ${closing ? slideOut : slideIn} ${className}`}
      >
        <div className="flex items-center gap-2 border-b border-ot-border px-4 py-3">
          {icon}
          <h2 id={titleId} className="text-sm font-bold text-ot-text">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={m.closeDialog}
            className="ms-auto grid h-8 w-8 place-items-center rounded-ot-sm text-ot-muted transition-colors hover:bg-ot-surface-2 hover:text-ot-text"
          >
            <X size={16} aria-hidden />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-3.5 text-sm text-ot-muted">{children}</div>
        {footer ? (
          <div className="flex justify-end gap-2 border-t border-ot-border px-4 py-3">{footer}</div>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}
