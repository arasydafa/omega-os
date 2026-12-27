'use client';

import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Trash2, TriangleAlert } from 'lucide-react';
import { Button } from './Button.js';
import { Modal } from './Modal.js';
import { useMessages } from '../messages.js';

export interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  /** Runs on confirm. If it returns a promise the dialog shows a loading state until it settles. */
  onConfirm: () => void | Promise<void>;
  title: ReactNode;
  /** Body copy. State exactly what will happen and whether it can be undone. */
  children?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  /** 'danger' uses the maroon confirm button for destructive actions. Defaults to 'primary'. */
  tone?: 'primary' | 'danger';
  /** Leading title icon. Defaults to trash-2 (danger) or triangle-alert (primary). */
  icon?: ReactNode;
}

/**
 * Confirmation prompt built on Modal. Focus starts on Cancel so a stray Enter
 * never confirms a destructive action, and the dialog cannot be dismissed while
 * an async confirm is running.
 */
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  children,
  confirmLabel,
  cancelLabel,
  tone = 'primary',
  icon,
}: ConfirmDialogProps) {
  const m = useMessages();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const [loading, setLoading] = useState(false);

  const confirm = async () => {
    const result = onConfirm();
    if (result && typeof (result as Promise<void>).then === 'function') {
      setLoading(true);
      try {
        await result;
      } catch (err) {
        // Keep the dialog open so the user can retry or cancel. Handle your own errors inside onConfirm to show them.
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
  };

  const danger = tone === 'danger';
  return (
    <Modal
      open={open}
      onClose={loading ? () => {} : onClose}
      title={title}
      size="sm"
      role="alertdialog"
      initialFocusRef={cancelRef}
      icon={icon ?? (danger ? <Trash2 size={16} className="text-danger" /> : <TriangleAlert size={16} />)}
      footer={
        <>
          <button
            ref={cancelRef}
            type="button"
            disabled={loading}
            onClick={onClose}
            className="inline-flex h-10 items-center justify-center rounded-ot-md border border-ot-border bg-transparent px-4 font-sans text-sm font-semibold text-ot-text transition-colors hover:bg-ot-surface-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {cancelLabel ?? m.cancel}
          </button>
          <Button variant={danger ? 'danger' : 'primary'} loading={loading} onClick={confirm}>
            {confirmLabel ?? m.confirm}
          </Button>
        </>
      }
    >
      {children}
    </Modal>
  );
}
