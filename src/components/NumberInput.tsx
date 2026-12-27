'use client';

import { useMessages } from '../messages.js';
import { useId, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { Minus, Plus } from 'lucide-react';
import { FormValue } from './FormValue.js';
import { controlProps, splitControlAttrs } from '../native.js';
import type { RootAttrs } from '../native.js';

export interface NumberInputProps extends RootAttrs {
  /** Submits the number through a plain form. */
  name?: string;
  value?: number | null;
  defaultValue?: number | null;
  onChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: ReactNode;
  helper?: ReactNode;
  error?: ReactNode;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

const clamp = (n: number, min?: number, max?: number) =>
  Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n));

/** A number field with stepper buttons. Keeps what you type until blur, then clamps to min and max. */
export function NumberInput({
  name,
  value,
  defaultValue = null,
  onChange,
  min,
  max,
  step = 1,
  label,
  helper,
  error,
  placeholder,
  disabled = false,
  className = '',
  ...rest
}: NumberInputProps) {
  const m = useMessages();
  const { control, root } = splitControlAttrs(rest);
  const id = useId();
  const inputId = control.id ?? id;
  const messageId = `${id}-msg`;
  const [inner, setInner] = useState<number | null>(defaultValue);
  const current = value !== undefined ? value : inner;
  const [draft, setDraft] = useState<string | null>(null);
  const shown = draft ?? (current === null ? '' : String(current));

  const commit = (n: number | null) => {
    if (value === undefined) setInner(n);
    onChange?.(n);
  };

  const bump = (dir: 1 | -1) => {
    const base = current ?? min ?? 0;
    const next = clamp(Math.round((base + dir * step) * 1e10) / 1e10, min, max);
    setDraft(null);
    commit(next);
  };

  const onBlur = () => {
    if (draft === null) return;
    const n = draft.trim() === '' ? null : Number(draft);
    setDraft(null);
    if (n === null || Number.isNaN(n)) commit(draft.trim() === '' ? null : current);
    else commit(clamp(n, min, max));
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      bump(1);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      bump(-1);
    }
  };

  const atMin = current !== null && min !== undefined && current <= min;
  const atMax = current !== null && max !== undefined && current >= max;
  const btn =
    'grid h-full w-9 shrink-0 place-items-center text-ot-muted transition-colors hover:bg-ot-surface-2 hover:text-ot-text disabled:cursor-not-allowed disabled:opacity-40';

  return (
    <>
      <div {...root} className={className}>
        {label ? (
          <label htmlFor={inputId} className="mb-1.5 block font-sans text-[13px] font-semibold text-ot-text">
            {label}
          </label>
        ) : null}
        <div
          className={`flex h-10 overflow-hidden rounded-ot-md border bg-ot-bg font-sans focus-within:shadow-ot-ring ${
            error ? 'border-danger' : 'border-ot-border focus-within:border-navy'
          } ${disabled ? 'opacity-50' : ''}`}
        >
          <button type="button" aria-label={m.decrease} tabIndex={-1} disabled={disabled || atMin} onClick={() => bump(-1)} className={`${btn} border-e border-ot-border`}>
            <Minus size={14} aria-hidden />
          </button>
          <input
            id={inputId}
            {...controlProps(control, { describedBy: error || helper ? messageId : undefined, invalid: !!error })}
            type="text"
            inputMode="decimal"
            role="spinbutton"
            aria-valuenow={current ?? undefined}
            aria-valuemin={min}
            aria-valuemax={max}
            value={shown}
            placeholder={placeholder}
            disabled={disabled}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={onBlur}
            onKeyDown={onKeyDown}
            className="min-w-0 flex-1 bg-transparent px-2 text-center text-sm text-ot-text outline-none placeholder:text-ot-muted"
          />
          <button type="button" aria-label={m.increase} tabIndex={-1} disabled={disabled || atMax} onClick={() => bump(1)} className={`${btn} border-s border-ot-border`}>
            <Plus size={14} aria-hidden />
          </button>
        </div>
        {error ? (
          <p id={messageId} role="alert" className="mt-1.5 font-sans text-[13px] text-danger">
            {error}
          </p>
        ) : helper ? (
          <p id={messageId} className="mt-1.5 font-sans text-[13px] text-ot-muted">
            {helper}
          </p>
        ) : null}
      </div>
      <FormValue name={name} value={current === null ? null : String(current)} />
    </>
  );
}
