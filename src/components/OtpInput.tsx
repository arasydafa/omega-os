'use client';

import { useId, useRef, useState } from 'react';
import type { ClipboardEvent, KeyboardEvent, ReactNode } from 'react';
import { useMessages } from '../messages.js';
import { FormValue } from './FormValue.js';
import { controlProps, splitControlAttrs } from '../native.js';
import type { RootAttrs } from '../native.js';

export interface OtpInputProps extends RootAttrs {
  /** Submits the code through a plain form. */
  name?: string;
  /** Number of boxes. Defaults to 6. */
  length?: number;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Called once when every box is filled. */
  onComplete?: (value: string) => void;
  label?: ReactNode;
  helper?: string;
  error?: string;
  /** Accepted characters. Defaults to digits. */
  pattern?: RegExp;
  disabled?: boolean;
  className?: string;
}

/** A one-time-code field: one box per character, with paste and auto-advance. */
export function OtpInput({
  name,
  length = 6,
  value,
  defaultValue = '',
  onChange,
  onComplete,
  label = 'One-time code',
  helper,
  error,
  pattern = /^\d$/,
  disabled = false,
  className = '',
  ...rest
}: OtpInputProps) {
  const { control, root } = splitControlAttrs(rest);
  const m = useMessages();
  const id = useId();
  const messageId = `${id}-msg`;
  const labelId = `${id}-label`;
  const textLabel = typeof label === 'string' ? label : undefined;
  const [inner, setInner] = useState(defaultValue.slice(0, length));
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const current = (value !== undefined ? value : inner).slice(0, length);

  const commit = (next: string) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
    if (next.length === length && !next.includes(' ')) onComplete?.(next);
  };
  const focusAt = (i: number) => refs.current[Math.max(0, Math.min(length - 1, i))]?.focus();

  const setChar = (i: number, ch: string) => {
    const chars = current.padEnd(length, ' ').split('');
    chars[i] = ch;
    const next = chars.join('').replace(/ +$/, '');
    // Spaces in the middle would shift later boxes, so keep them as empty slots.
    commit(next);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>, i: number) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (current[i] && current[i] !== ' ') setChar(i, ' ');
      else if (i > 0) {
        setChar(i - 1, ' ');
        focusAt(i - 1);
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      focusAt(i - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      focusAt(i + 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      focusAt(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      focusAt(length - 1);
    }
  };

  const onPaste = (e: ClipboardEvent<HTMLInputElement>, i: number) => {
    e.preventDefault();
    const chars = [...e.clipboardData.getData('text')].filter((c) => pattern.test(c));
    if (chars.length === 0) return;
    const base = current.padEnd(length, ' ').split('');
    chars.slice(0, length - i).forEach((c, k) => {
      base[i + k] = c;
    });
    commit(base.join('').replace(/ +$/, ''));
    focusAt(i + chars.length);
  };

  return (
    <>
      <div {...root} className={className}>
        <div
          role="group"
          id={control.id}
          {...controlProps(control, { describedBy: error || helper ? messageId : undefined })}
          aria-label={control['aria-label'] ?? textLabel}
          aria-labelledby={control['aria-labelledby'] ?? (textLabel === undefined && label && !control['aria-label'] ? labelId : undefined)}
        >
          <p id={labelId} className="mb-1.5 font-sans text-[13px] font-semibold text-ot-text" aria-hidden={textLabel !== undefined || undefined}>
            {label}
          </p>
          <div dir="ltr" className="flex gap-2">
            {Array.from({ length }, (_, i) => (
              <input
                key={i}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                inputMode="numeric"
                autoComplete={i === 0 ? 'one-time-code' : 'off'}
                maxLength={1}
                disabled={disabled}
                aria-label={m.otpDigit(i + 1, length)}
                aria-invalid={error ? true : undefined}
                value={current[i] && current[i] !== ' ' ? current[i] : ''}
                onChange={(e) => {
                  const ch = e.target.value.slice(-1);
                  if (!ch) return;
                  if (!pattern.test(ch)) return;
                  setChar(i, ch);
                  if (i < length - 1) focusAt(i + 1);
                }}
                onKeyDown={(e) => onKeyDown(e, i)}
                onPaste={(e) => onPaste(e, i)}
                onFocus={(e) => e.currentTarget.select()}
                className={`h-11 w-10 rounded-ot-md border bg-ot-bg text-center font-mono text-base text-ot-text outline-none transition-shadow focus:border-navy focus:shadow-ot-ring disabled:cursor-not-allowed disabled:opacity-50 ${
                  error ? 'border-danger focus:border-danger' : 'border-ot-border'
                }`}
              />
            ))}
          </div>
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
      <FormValue name={name} value={current.replace(/ /g, '')} />
    </>
  );
}
