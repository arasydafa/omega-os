'use client';

import { useMessages } from '../messages.js';
import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { Clock, X } from 'lucide-react';
import { useEscapeLayer } from '../overlay.js';
import { FormValue } from './FormValue.js';
import { controlProps, splitControlAttrs } from '../native.js';
import type { RootAttrs } from '../native.js';

export interface TimePickerProps extends RootAttrs {
  /** Submits the time (HH:mm) through a plain form. */
  name?: string;
  /** 24-hour time, HH:mm. */
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (time: string | null) => void;
  label?: ReactNode;
  helper?: string;
  error?: string;
  /** Minute interval shown in the minutes column. Defaults to 5. */
  minuteStep?: 1 | 5 | 10 | 15 | 30;
  /** Earliest and latest time, HH:mm, inclusive. */
  min?: string;
  max?: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

const TIME = /^([01]\d|2[0-3]):([0-5]\d)$/;
const pad = (n: number) => `${n}`.padStart(2, '0');

function parse(s: string | null | undefined): { h: number; m: number } | null {
  if (!s) return null;
  const m = TIME.exec(s);
  return m ? { h: Number(m[1]), m: Number(m[2]) } : null;
}

const minutesOf = (s: string | undefined) => {
  const p = parse(s);
  return p ? p.h * 60 + p.m : null;
};

export function TimePicker({
  name,
  value,
  defaultValue = null,
  onChange,
  label,
  helper,
  error,
  minuteStep = 5,
  min,
  max,
  placeholder = 'Pick a time',
  disabled = false,
  className = '',
  ...rest
}: TimePickerProps) {
  const m = useMessages();
  const { control, root } = splitControlAttrs(rest);
  const fieldId = useId();
  const inputId = control.id ?? fieldId;
  const [inner, setInner] = useState<string | null>(defaultValue);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const current = value !== undefined ? value : inner;
  const parsed = parse(current);
  // A half-picked time lives here until both hour and minute are known.
  const [draftH, setDraftH] = useState<number | null>(null);
  const lo = minutesOf(min);
  const hi = minutesOf(max);
  const hours = Array.from({ length: 24 }, (_, i) => i);
  const minutes = Array.from({ length: Math.floor(60 / minuteStep) }, (_, i) => i * minuteStep);
  const activeH = draftH ?? parsed?.h ?? null;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  // Scroll the chosen values into view when the panel opens.
  useEffect(() => {
    if (!open) return;
    rootRef.current?.querySelectorAll<HTMLElement>('[aria-selected="true"]').forEach((el) => el.scrollIntoView?.({ block: 'center' }));
  }, [open]);

  useEscapeLayer(open, () => setOpen(false));

  const commit = (next: string | null) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };

  const hourBlocked = (h: number) => (lo !== null && h * 60 + 59 < lo) || (hi !== null && h * 60 > hi);
  const minuteBlocked = (h: number, m: number) => {
    const t = h * 60 + m;
    return (lo !== null && t < lo) || (hi !== null && t > hi);
  };

  const pickHour = (h: number) => {
    setDraftH(h);
    // Keep the current minute when it is still allowed, otherwise wait for a minute pick.
    if (parsed && !minuteBlocked(h, parsed.m)) {
      commit(`${pad(h)}:${pad(parsed.m)}`);
      setDraftH(null);
    }
  };
  const pickMinute = (m: number) => {
    const h = activeH ?? parsed?.h ?? 0;
    commit(`${pad(h)}:${pad(m)}`);
    setDraftH(null);
    setOpen(false);
  };

  const onColumnKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
    const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('[role="option"]:not(:disabled)'));
    if (items.length === 0) return;
    const at = items.indexOf(document.activeElement as HTMLElement);
    let next: number;
    if (e.key === 'ArrowDown') next = Math.min(at + 1, items.length - 1);
    else if (e.key === 'ArrowUp') next = Math.max(at - 1, 0);
    else if (e.key === 'Home') next = 0;
    else next = items.length - 1;
    e.preventDefault();
    items[next]?.focus();
  };

  const col = (title: string, children: ReactNode) => (
    <div
      role="listbox"
      aria-label={title}
      onKeyDown={onColumnKey}
      className="grid max-h-56 w-20 content-start gap-0.5 overflow-y-auto"
    >
      {children}
    </div>
  );

  const optionClass = (on: boolean) =>
    `h-9 rounded-ot-sm font-sans text-[13px] transition-colors disabled:cursor-not-allowed disabled:opacity-30 ${
      on ? 'bg-navy font-semibold text-white' : 'text-ot-text hover:bg-ot-surface-2'
    }`;

  return (
    <>
      <div {...root} ref={rootRef} className={className}>
        {label ? (
          <label htmlFor={inputId} className="mb-1.5 block font-sans text-[13px] font-semibold text-ot-text">
            {label}
          </label>
        ) : null}
        <div className="relative">
          <input
            id={inputId}
            {...controlProps(control, { describedBy: undefined, invalid: !!error })}
            readOnly
            value={current ?? ''}
            placeholder={placeholder}
            disabled={disabled}
            onFocus={() => !disabled && setOpen(true)}
            onClick={() => !disabled && setOpen(true)}
            aria-haspopup="dialog"
            className={`[unicode-bidi:plaintext] h-10 w-full cursor-pointer rounded-ot-md border bg-ot-bg ps-3 pe-16 font-mono text-sm text-ot-text outline-none transition-shadow placeholder:font-sans placeholder:text-ot-muted focus:border-navy focus:shadow-ot-ring ${
              error ? 'border-danger focus:border-danger' : 'border-ot-border'
            } disabled:cursor-not-allowed disabled:opacity-50`}
          />
          <span className="pointer-events-none absolute end-10 top-1/2 -translate-y-1/2 text-ot-muted">
            <Clock size={16} aria-hidden />
          </span>
          {current && !disabled ? (
            <button
              type="button"
              aria-label={m.clearTime}
              onClick={() => {
                commit(null);
                setDraftH(null);
              }}
              className="absolute end-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-ot-sm text-ot-muted transition-colors hover:bg-ot-surface-2 hover:text-ot-text"
            >
              <X size={15} aria-hidden />
            </button>
          ) : null}
          {open && !disabled ? (
            <div
              role="dialog"
              aria-label={typeof label === 'string' ? label : m.chooseTime}
              className="ot-anim-pop-in absolute start-0 top-[calc(100%+8px)] z-ot-dropdown flex gap-2 rounded-ot-md border border-ot-border bg-ot-surface p-2 shadow-ot-md"
            >
              {col(
                m.hour,
                hours.map((h) => (
                  <button
                    key={h}
                    type="button"
                    role="option"
                    aria-selected={activeH === h}
                    disabled={hourBlocked(h)}
                    onClick={() => pickHour(h)}
                    className={optionClass(activeH === h)}
                  >
                    {pad(h)}
                  </button>
                )),
              )}
              {col(
                m.minute,
                minutes.map((m) => (
                  <button
                    key={m}
                    type="button"
                    role="option"
                    aria-selected={parsed?.m === m && (draftH === null || draftH === parsed?.h)}
                    disabled={minuteBlocked(activeH ?? 0, m)}
                    onClick={() => pickMinute(m)}
                    className={optionClass(parsed?.m === m && (draftH === null || draftH === parsed?.h))}
                  >
                    {pad(m)}
                  </button>
                )),
              )}
            </div>
          ) : null}
        </div>
        {error ? (
          <p role="alert" className="mt-1.5 font-sans text-[13px] text-danger">
            {error}
          </p>
        ) : helper ? (
          <p className="mt-1.5 font-sans text-[13px] text-ot-muted">{helper}</p>
        ) : null}
      </div>
      <FormValue name={name} value={current} />
    </>
  );
}
