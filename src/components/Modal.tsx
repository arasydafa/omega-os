'use client';

import { useMessages } from '../messages.js';
import { useEffect, useId, useRef, useState } from 'react';
import type { ReactNode, RefObject } from 'react';
import { createPortal } from 'react-dom';
import { useEscapeLayer, useScrollLock } from '../overlay.js';
import { X } from 'lucide-react';

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  /** Also called with `false` when the modal asks to close, the same shape as Popover and Collapsible. */
  onOpenChange?: (open: boolean) => void;
  /** Extra classes on the panel. */
  className?: string;
  title: ReactNode;
  children: ReactNode;
  /** Right-aligned footer actions, e.g. Cancel + Delete buttons. */
  footer?: ReactNode;
  /** Leading icon next to the title. Use lucide-react, never emoji. */
  icon?: ReactNode;
  /** Panel width. Defaults to 'md' (420px, legacy). */
  size?: ModalSize;
  /** Element to focus on open instead of the panel, e.g. the safe action of a destructive dialog. */
  initialFocusRef?: RefObject<HTMLElement | null>;
  /** Use 'alertdialog' for dialogs that demand a decision. Defaults to 'dialog'. */
  role?: 'dialog' | 'alertdialog';
}

const MODAL_WIDTH: Record<ModalSize, string> = {
  sm: 'max-w-[380px]',
  md: 'max-w-[420px]',
  lg: 'max-w-[640px]',
  xl: 'max-w-[896px]',
};

function focusables(root: HTMLElement): HTMLElement[] {
  return Array.from(
    root.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  );
}

export function Modal({
  open,
  onClose: onCloseProp,
  onOpenChange,
  className = '',
  title,
  children,
  footer,
  icon,
  size = 'md',
  initialFocusRef,
  role = 'dialog',
}: ModalProps) {
  const m = useMessages();
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const prevFocus = useRef<Element | null>(null);
  const onClose = () => {
    onCloseProp();
    onOpenChange?.(false);
  };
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
    }, 130);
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

  return createPortal(
    <div
      className={`fixed inset-0 z-ot-modal flex items-center justify-center bg-black/50 p-5 backdrop-blur-[4px] ${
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
        className={`w-full ${MODAL_WIDTH[size]} rounded-ot-lg border border-ot-border bg-ot-surface font-sans outline-none shadow-ot-lg ${
          closing ? 'ot-anim-pop-out' : 'ot-anim-pop-in'
        } ${className}`}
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
        <div className="px-4 py-3.5 text-sm text-ot-muted">{children}</div>
        {footer ? (
          <div className="flex justify-end gap-2 border-t border-ot-border px-4 py-3">{footer}</div>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}
