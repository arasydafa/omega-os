'use client';

import { useId, useRef, useState } from 'react';
import type { ClipboardEvent, KeyboardEvent, ReactNode } from 'react';
import { X } from 'lucide-react';
import { Badge } from './Badge.js';
import type { BadgeTone } from './Badge.js';
import { useMessages } from '../messages.js';

export interface TagProps {
  tone?: BadgeTone;
  /** Leading icon (12px). Use lucide-react, never emoji. */
  icon?: ReactNode;
  /** Shows a remove button when set. */
  onRemove?: () => void;
  /** Accessible name for the remove button. Defaults to "Remove <text>" for string children. */
  removeLabel?: string;
  children: ReactNode;
  className?: string;
}

export function Tag({ tone = 'grey', icon, onRemove, removeLabel, children, className = '' }: TagProps) {
  const m = useMessages();
  const name = removeLabel ?? m.removeTag(typeof children === 'string' ? children : 'tag');
  return (
    <Badge tone={tone} icon={icon} className={onRemove ? `pe-1.5 ${className}` : className}>
      {children}
      {onRemove ? (
        <button
          type="button"
          onClick={onRemove}
          aria-label={name}
          className="-my-0.5 grid h-5 w-5 place-items-center rounded-full transition-colors hover:bg-black/10 dark:hover:bg-white/10"
        >
          <X size={12} aria-hidden />
        </button>
      ) : null}
    </Badge>
  );
}

export interface TagInputProps {
  /** Current tags. The component is controlled. */
  value: string[];
  onChange: (value: string[]) => void;
  label?: ReactNode;
  helper?: ReactNode;
  error?: ReactNode;
  placeholder?: string;
  /** Maximum number of tags. Further input is ignored. */
  max?: number;
  disabled?: boolean;
  className?: string;
}

export function TagInput({
  value,
  onChange,
  label,
  helper,
  error,
  placeholder,
  max,
  disabled = false,
  className = '',
}: TagInputProps) {
  const m = useMessages();
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState('');

  const full = max !== undefined && value.length >= max;

  const add = (raw: string[]) => {
    const next = [...value];
    for (const part of raw) {
      const t = part.trim();
      if (!t || next.includes(t)) continue;
      if (max !== undefined && next.length >= max) break;
      next.push(t);
    }
    if (next.length !== value.length) onChange(next);
    setDraft('');
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      add([draft]);
    } else if (e.key === 'Backspace' && draft === '' && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };

  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData('text');
    if (!text.includes(',')) return;
    e.preventDefault();
    add(text.split(','));
  };

  return (
    <div className={className}>
      {label ? (
        <label htmlFor={id} className="mb-1.5 block font-sans text-[13px] font-semibold text-ot-text">
          {label}
        </label>
      ) : null}
      <div
        onClick={() => inputRef.current?.focus()}
        className={`flex min-h-10 w-full flex-wrap items-center gap-1.5 rounded-ot-md border bg-ot-bg px-2 py-1.5 font-sans transition-shadow focus-within:shadow-ot-ring ${
          error ? 'border-danger focus-within:border-danger' : 'border-ot-border focus-within:border-navy'
        } ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
      >
        {value.map((tag) => (
          <Tag key={tag} tone="navy" onRemove={disabled ? undefined : () => onChange(value.filter((t) => t !== tag))}>
            {tag}
          </Tag>
        ))}
        <input
          ref={inputRef}
          id={id}
          value={draft}
          disabled={disabled}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          onBlur={() => draft.trim() && add([draft])}
          placeholder={full ? '' : value.length === 0 ? (placeholder ?? m.addTag) : ''}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || helper ? `${id}-note` : undefined}
          className="min-w-[8ch] flex-1 bg-transparent px-1 text-sm text-ot-text outline-none placeholder:text-ot-muted"
        />
      </div>
      {error ? (
        <p id={`${id}-note`} role="alert" className="mt-1.5 font-sans text-[13px] text-danger">
          {error}
        </p>
      ) : helper ? (
        <p id={`${id}-note`} className="mt-1.5 font-sans text-[13px] text-ot-muted">
          {helper}
        </p>
      ) : null}
    </div>
  );
}
