'use client';

import { useMessages } from '../messages.js';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEscapeLayer } from '../overlay.js';
import { isRtl } from '../direction.js';
import { FormValue } from './FormValue.js';
import { controlProps, splitControlAttrs } from '../native.js';
import type { RootAttrs } from '../native.js';

export interface DatePickerProps extends RootAttrs {
  /** Submits the ISO date through a plain form. */
  name?: string;
  /** ISO date YYYY-MM-DD. */
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (iso: string | null) => void;
  label?: ReactNode;
  helper?: string;
  error?: string;
  /** ISO bounds, inclusive. */
  min?: string;
  max?: string;
  /** BCP 47 locale for names and display. Defaults to id-ID. */
  locale?: string;
  /** 0 = Sunday, 1 = Monday. Defaults to Monday. */
  weekStart?: 0 | 1;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

function parseISO(s: string | null | undefined): Date | null {
  if (!s) return null;
  const m = ISO.exec(s);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(d.getTime()) ? null : d;
}

function toISO(d: Date): string {
  const m = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

function sameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export function DatePicker({
  name,
  value,
  defaultValue = null,
  onChange,
  label,
  helper,
  error,
  min,
  max,
  locale = 'id-ID',
  weekStart = 1,
  placeholder = 'Pick a date',
  disabled = false,
  className = '',
  ...rest
}: DatePickerProps) {
  const m = useMessages();
  const { control, root } = splitControlAttrs(rest);
  const fieldId = useId();
  const inputId = control.id ?? fieldId;
  const [inner, setInner] = useState<string | null>(defaultValue);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const current = value !== undefined ? value : inner;
  const selected = parseISO(current);
  const today = useMemo(() => new Date(), []);
  const [view, setView] = useState(() => {
    const base = selected ?? today;
    return { year: base.getFullYear(), month: base.getMonth() };
  });
  const [focusDay, setFocusDay] = useState<Date | null>(selected);
  const [mode, setMode] = useState<'day' | 'month' | 'year'>('day');
  const [yearBase, setYearBase] = useState(() => {
    const base = (selected ?? today).getFullYear();
    return base - (base % 12);
  });

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => {
      document.removeEventListener('mousedown', onDown);
    };
  }, [open]);

  useEscapeLayer(open, () => setOpen(false));

  const pick = (iso: string | null) => {
    if (value === undefined) setInner(iso);
    onChange?.(iso);
    setOpen(false);
  };

  const minD = parseISO(min);
  const maxD = parseISO(max);
  const inRange = (d: Date) => (!minD || d >= minD) && (!maxD || d <= maxD);
  const monthInRange = (year: number, month: number) => {
    const start = new Date(year, month, 1);
    const end = new Date(year, month + 1, 0);
    return (!maxD || start <= maxD) && (!minD || end >= minD);
  };
  const yearInRange = (year: number) => {
    const start = new Date(year, 0, 1);
    const end = new Date(year, 11, 31);
    return (!maxD || start <= maxD) && (!minD || end >= minD);
  };
  const monthNames = (() => {
    const fmt = new Intl.DateTimeFormat(locale, { month: 'short' });
    return Array.from({ length: 12 }, (_, m) => fmt.format(new Date(2024, m, 1)));
  })();

  const monthLabel = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(
    new Date(view.year, view.month, 1),
  );
  const weekdays = (() => {
    const base = new Date(2024, 0, 7 + weekStart); // a Sunday + offset
    return Array.from({ length: 7 }, (_, i) =>
      new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(new Date(base.getFullYear(), base.getMonth(), base.getDate() + i)),
    );
  })();

  const first = new Date(view.year, view.month, 1);
  const lead = (first.getDay() - weekStart + 7) % 7;
  const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array<null>(lead).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(view.year, view.month, i + 1)),
  ];

  const weeks: (Date | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    const row = cells.slice(i, i + 7);
    while (row.length < 7) row.push(null);
    weeks.push(row);
  }

  const moveMonth = (dir: 1 | -1) => {
    const d = new Date(view.year, view.month + dir, 1);
    setView({ year: d.getFullYear(), month: d.getMonth() });
  };

  const moveFocus = (e: KeyboardEvent, d: Date) => {
    const delta =
      e.key === 'ArrowRight' ? (isRtl(e.currentTarget as Element) ? -1 : 1) : e.key === 'ArrowLeft' ? (isRtl(e.currentTarget as Element) ? 1 : -1) : e.key === 'ArrowDown' ? 7 : e.key === 'ArrowUp' ? -7 : 0;
    if (delta === 0) return;
    e.preventDefault();
    const next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + delta);
    if (!inRange(next)) return;
    setFocusDay(next);
    setView({ year: next.getFullYear(), month: next.getMonth() });
    requestAnimationFrame(() => {
      rootRef.current?.querySelector<HTMLElement>(`[data-day="${toISO(next)}"]`)?.focus();
    });
  };

  const display = selected
    ? selected.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' })
    : '';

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
            value={display}
            placeholder={placeholder}
            disabled={disabled}
            onFocus={() => {
              if (!disabled) {
                setFocusDay(selected);
                setMode('day');
                setOpen(true);
              }
            }}
            onClick={() => {
              // Focus already opens; keep idempotent so focus+click never toggles shut.
              if (!disabled) {
                setMode('day');
                setOpen(true);
              }
            }}
            aria-haspopup="dialog"
            className={`[unicode-bidi:plaintext] h-10 w-full cursor-pointer rounded-ot-md border bg-ot-bg ps-3 pe-16 font-sans text-sm text-ot-text outline-none transition-shadow placeholder:text-ot-muted focus:border-navy focus:shadow-ot-ring ${
              error ? 'border-danger focus:border-danger' : 'border-ot-border'
            } disabled:cursor-not-allowed disabled:opacity-50`}
          />
          <span className="pointer-events-none absolute end-10 top-1/2 -translate-y-1/2 text-ot-muted">
            <CalendarDays size={16} aria-hidden />
          </span>
          {current && !disabled ? (
            <button
              type="button"
              aria-label={m.clearDate}
              onClick={() => pick(null)}
              className="absolute end-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-ot-sm text-ot-muted transition-colors hover:bg-ot-surface-2 hover:text-ot-text"
            >
              <X size={15} aria-hidden />
            </button>
          ) : null}
          {open && !disabled ? (
            <div
              role="dialog"
              aria-label={typeof label === 'string' ? label : m.chooseDate}
              className="ot-anim-pop-in absolute inset-x-0 top-[calc(100%+8px)] z-ot-dropdown rounded-ot-md border border-ot-border bg-ot-surface p-3 shadow-ot-md"
            >
              <div className="mb-2 flex items-center justify-between">
                {mode === 'day' ? (
                  <>
                    <button
                      type="button"
                      aria-label={m.previousMonth}
                      onClick={() => moveMonth(-1)}
                      className="grid h-8 w-8 place-items-center rounded-ot-sm text-ot-muted transition-colors hover:bg-ot-surface-2 hover:text-ot-text"
                    >
                      <ChevronLeft size={16} aria-hidden className="rtl:-scale-x-100" />
                    </button>
                    <button
                      type="button"
                      aria-label={m.chooseMonth}
                      onClick={() => setMode('month')}
                      className="rounded-ot-sm px-2 py-1 font-sans text-sm font-semibold capitalize text-ot-text transition-colors hover:bg-ot-surface-2"
                    >
                      {monthLabel}
                    </button>
                    <button
                      type="button"
                      aria-label={m.nextMonth}
                      onClick={() => moveMonth(1)}
                      className="grid h-8 w-8 place-items-center rounded-ot-sm text-ot-muted transition-colors hover:bg-ot-surface-2 hover:text-ot-text"
                    >
                      <ChevronRight size={16} aria-hidden className="rtl:-scale-x-100" />
                    </button>
                  </>
                ) : mode === 'month' ? (
                  <>
                    <button
                      type="button"
                      aria-label={m.previousYear}
                      onClick={() => setView((v) => ({ ...v, year: v.year - 1 }))}
                      className="grid h-8 w-8 place-items-center rounded-ot-sm text-ot-muted transition-colors hover:bg-ot-surface-2 hover:text-ot-text"
                    >
                      <ChevronLeft size={16} aria-hidden className="rtl:-scale-x-100" />
                    </button>
                    <button
                      type="button"
                      aria-label={m.chooseYear}
                      onClick={() => {
                        setYearBase(view.year - (view.year % 12));
                        setMode('year');
                      }}
                      className="rounded-ot-sm px-2 py-1 font-sans text-sm font-semibold text-ot-text transition-colors hover:bg-ot-surface-2"
                    >
                      {view.year}
                    </button>
                    <button
                      type="button"
                      aria-label={m.nextYear}
                      onClick={() => setView((v) => ({ ...v, year: v.year + 1 }))}
                      className="grid h-8 w-8 place-items-center rounded-ot-sm text-ot-muted transition-colors hover:bg-ot-surface-2 hover:text-ot-text"
                    >
                      <ChevronRight size={16} aria-hidden className="rtl:-scale-x-100" />
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      aria-label={m.previousYears}
                      onClick={() => setYearBase((b) => b - 12)}
                      className="grid h-8 w-8 place-items-center rounded-ot-sm text-ot-muted transition-colors hover:bg-ot-surface-2 hover:text-ot-text"
                    >
                      <ChevronLeft size={16} aria-hidden className="rtl:-scale-x-100" />
                    </button>
                    <p className="font-sans text-sm font-semibold text-ot-text">
                      {yearBase} – {yearBase + 11}
                    </p>
                    <button
                      type="button"
                      aria-label={m.nextYears}
                      onClick={() => setYearBase((b) => b + 12)}
                      className="grid h-8 w-8 place-items-center rounded-ot-sm text-ot-muted transition-colors hover:bg-ot-surface-2 hover:text-ot-text"
                    >
                      <ChevronRight size={16} aria-hidden className="rtl:-scale-x-100" />
                    </button>
                  </>
                )}
              </div>
              {mode === 'day' ? (
              <div role="grid" aria-label={monthLabel} className="grid grid-cols-7 gap-0.5">
                {weekdays.map((w, i) => (
                  <span key={i} className="py-1 text-center font-sans text-xs text-ot-muted" aria-hidden>
                    {w}
                  </span>
                ))}
                {weeks.map((week, wi) => (
                  <div key={wi} role="row" className="contents">
                    {week.map((d, i) =>
                  d === null ? (
                    <span key={`gap-${i}`} role="gridcell" aria-hidden="true" />
                  ) : (
                    <button
                      key={toISO(d)}
                      type="button"
                      role="gridcell"
                      data-day={toISO(d)}
                      aria-label={d.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' })}
                      aria-selected={selected ? sameDay(d, selected) : false}
                      aria-current={sameDay(d, today) ? 'date' : undefined}
                      autoFocus={focusDay ? sameDay(d, focusDay) : false}
                      disabled={!inRange(d)}
                      onClick={() => pick(toISO(d))}
                      onKeyDown={(e) => moveFocus(e, d)}
                      onMouseEnter={() => setFocusDay(d)}
                      className={`grid h-9 place-items-center rounded-ot-sm font-sans text-[13px] transition-colors disabled:cursor-not-allowed disabled:opacity-30 ${
                        selected && sameDay(d, selected)
                          ? 'bg-navy font-semibold text-white'
                          : 'text-ot-text hover:bg-ot-surface-2'
                      } ${sameDay(d, today) && !(selected && sameDay(d, selected)) ? 'underline underline-offset-4' : ''}`}
                    >
                      {d.getDate()}
                    </button>
                  ),
                    )}
                  </div>
                ))}
              </div>
              ) : mode === 'month' ? (
              <div role="group" aria-label={m.monthsOf(view.year)} className="grid grid-cols-3 gap-1">
                {monthNames.map((name, m) => {
                  const current = m === view.month;
                  return (
                    <button
                      key={m}
                      type="button"
                      disabled={!monthInRange(view.year, m)}
                      onClick={() => {
                        setView((v) => ({ ...v, month: m }));
                        setMode('day');
                      }}
                      aria-label={`${new Intl.DateTimeFormat(locale, { month: 'long' }).format(new Date(view.year, m, 1))} ${view.year}`}
                      className={`h-10 rounded-ot-sm font-sans text-[13px] transition-colors disabled:cursor-not-allowed disabled:opacity-30 ${
                        current ? 'bg-navy font-semibold text-white' : 'text-ot-text hover:bg-ot-surface-2'
                      }`}
                    >
                      {name}
                    </button>
                  );
                })}
              </div>
              ) : (
              <div role="group" aria-label={m.yearsRange(yearBase, yearBase + 11)} className="grid grid-cols-3 gap-1">
                {Array.from({ length: 12 }, (_, i) => yearBase + i).map((y) => (
                  <button
                    key={y}
                    type="button"
                    disabled={!yearInRange(y)}
                    onClick={() => {
                      setView((v) => ({ ...v, year: y }));
                      setMode('month');
                    }}
                    aria-label={m.yearLabel(y)}
                    aria-current={y === today.getFullYear() ? 'date' : undefined}
                    className={`h-10 rounded-ot-sm font-sans text-[13px] transition-colors disabled:cursor-not-allowed disabled:opacity-30 ${
                      y === view.year ? 'bg-navy font-semibold text-white' : 'text-ot-text hover:bg-ot-surface-2'
                    }`}
                  >
                    {y}
                  </button>
                ))}
              </div>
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

