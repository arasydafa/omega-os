'use client';

import { useMessages } from '../messages.js';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { CalendarRange, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEscapeLayer } from '../overlay.js';
import { isRtl } from '../direction.js';
import { FormValue } from './FormValue.js';
import { controlProps, splitControlAttrs } from '../native.js';
import type { RootAttrs } from '../native.js';

export interface DateRange {
  /** ISO date YYYY-MM-DD, or null. */
  start: string | null;
  end: string | null;
}

export interface DateRangePickerProps extends RootAttrs {
  /** Submits `<name>-start` and `<name>-end` through a plain form. */
  name?: string;
  value?: DateRange;
  defaultValue?: DateRange;
  /** Called when the range changes. A half-picked range has an end of null. */
  onChange?: (range: DateRange) => void;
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
  return `${d.getFullYear()}-${`${d.getMonth() + 1}`.padStart(2, '0')}-${`${d.getDate()}`.padStart(2, '0')}`;
}

const EMPTY: DateRange = { start: null, end: null };

export function DateRangePicker({
  name,
  value,
  defaultValue = EMPTY,
  onChange,
  label,
  helper,
  error,
  min,
  max,
  locale = 'id-ID',
  weekStart = 1,
  placeholder = 'Pick a date range',
  disabled = false,
  className = '',
  ...rest
}: DateRangePickerProps) {
  const m = useMessages();
  const { control, root } = splitControlAttrs(rest);
  const fieldId = useId();
  const inputId = control.id ?? fieldId;
  const [inner, setInner] = useState<DateRange>(defaultValue);
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const current = value !== undefined ? value : inner;
  const start = parseISO(current.start);
  const end = parseISO(current.end);
  const today = useMemo(() => new Date(), []);
  const [view, setView] = useState(() => {
    const base = start ?? today;
    return { year: base.getFullYear(), month: base.getMonth() };
  });

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  useEscapeLayer(open, () => setOpen(false));

  const commit = (next: DateRange) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };

  const minD = parseISO(min);
  const maxD = parseISO(max);
  const inBounds = (d: Date) => (!minD || d >= minD) && (!maxD || d <= maxD);

  const pick = (d: Date) => {
    const iso = toISO(d);
    if (!start || end) {
      commit({ start: iso, end: null });
      return;
    }
    // Second click: order the two dates, then close.
    if (d < start) commit({ start: iso, end: toISO(start) });
    else commit({ start: toISO(start), end: iso });
    setHover(null);
    setOpen(false);
  };

  const preview = start && !end && hover ? parseISO(hover) : null;
  const lo = start && (end ?? preview) ? (start < (end ?? preview)! ? start : (end ?? preview)!) : start;
  const hi = start && (end ?? preview) ? (start < (end ?? preview)! ? (end ?? preview)! : start) : start;

  const monthLabel = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(
    new Date(view.year, view.month, 1),
  );
  const weekdays = (() => {
    const base = new Date(2024, 0, 7 + weekStart);
    return Array.from({ length: 7 }, (_, i) =>
      new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(new Date(2024, 0, base.getDate() + i)),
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
    if (!inBounds(next)) return;
    setView({ year: next.getFullYear(), month: next.getMonth() });
    setHover(toISO(next));
    requestAnimationFrame(() => {
      rootRef.current?.querySelector<HTMLElement>(`[data-day="${toISO(next)}"]`)?.focus();
    });
  };

  const fmt = (d: Date) => d.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' });
  const display = start ? (end ? `${fmt(start)} – ${fmt(end)}` : `${fmt(start)} – …`) : '';
  const hasValue = !!(current.start || current.end);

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
            onFocus={() => !disabled && setOpen(true)}
            onClick={() => !disabled && setOpen(true)}
            aria-haspopup="dialog"
            className={`[unicode-bidi:plaintext] h-10 w-full cursor-pointer rounded-ot-md border bg-ot-bg ps-3 pe-16 font-sans text-sm text-ot-text outline-none transition-shadow placeholder:text-ot-muted focus:border-navy focus:shadow-ot-ring ${
              error ? 'border-danger focus:border-danger' : 'border-ot-border'
            } disabled:cursor-not-allowed disabled:opacity-50`}
          />
          <span className="pointer-events-none absolute end-10 top-1/2 -translate-y-1/2 text-ot-muted">
            <CalendarRange size={16} aria-hidden />
          </span>
          {hasValue && !disabled ? (
            <button
              type="button"
              aria-label={m.clearRange}
              onClick={() => commit(EMPTY)}
              className="absolute end-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-ot-sm text-ot-muted transition-colors hover:bg-ot-surface-2 hover:text-ot-text"
            >
              <X size={15} aria-hidden />
            </button>
          ) : null}
          {open && !disabled ? (
            <div
              role="dialog"
              aria-label={typeof label === 'string' ? label : m.chooseDateRange}
              className="ot-anim-pop-in absolute start-0 top-[calc(100%+8px)] z-ot-dropdown w-[19rem] max-w-[calc(100vw-2rem)] rounded-ot-md border border-ot-border bg-ot-surface p-3 shadow-ot-md"
            >
              <div className="mb-2 flex items-center justify-between">
                <button
                  type="button"
                  aria-label={m.previousMonth}
                  onClick={() => moveMonth(-1)}
                  className="grid h-8 w-8 place-items-center rounded-ot-sm text-ot-muted transition-colors hover:bg-ot-surface-2 hover:text-ot-text"
                >
                  <ChevronLeft size={16} aria-hidden className="rtl:-scale-x-100" />
                </button>
                <p className="font-sans text-sm font-semibold capitalize text-ot-text" aria-live="polite">
                  {monthLabel}
                </p>
                <button
                  type="button"
                  aria-label={m.nextMonth}
                  onClick={() => moveMonth(1)}
                  className="grid h-8 w-8 place-items-center rounded-ot-sm text-ot-muted transition-colors hover:bg-ot-surface-2 hover:text-ot-text"
                >
                  <ChevronRight size={16} aria-hidden className="rtl:-scale-x-100" />
                </button>
              </div>
              <p className="mb-2 font-sans text-xs text-ot-muted">
                {!start || end ? m.pickFirstDay : m.pickLastDay}
              </p>
              <div role="grid" aria-label={monthLabel} className="grid grid-cols-7 gap-y-0.5">
                {weekdays.map((w, i) => (
                  <span key={i} className="py-1 text-center font-sans text-xs text-ot-muted" aria-hidden>
                    {w}
                  </span>
                ))}
                {weeks.map((week, wi) => (
                  <div key={wi} role="row" className="contents">
                    {week.map((d, i) => {
                  if (d === null) return <span key={`gap-${i}`} role="gridcell" aria-hidden="true" />;
                  const isStart = !!start && toISO(d) === toISO(start);
                  const isEnd = !!end && toISO(d) === toISO(end);
                  const inside = !!lo && !!hi && d >= lo && d <= hi;
                  const edge = isStart || isEnd || (!!preview && toISO(d) === toISO(preview));
                  return (
                    <button
                      key={toISO(d)}
                      type="button"
                      role="gridcell"
                      data-day={toISO(d)}
                      aria-label={d.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' })}
                      aria-selected={isStart || isEnd}
                      data-in-range={inside ? 'true' : undefined}
                      aria-current={toISO(d) === toISO(today) ? 'date' : undefined}
                      disabled={!inBounds(d)}
                      onClick={() => pick(d)}
                      onKeyDown={(e) => moveFocus(e, d)}
                      onMouseEnter={() => setHover(toISO(d))}
                      className={`grid h-9 place-items-center font-sans text-[13px] transition-colors disabled:cursor-not-allowed disabled:opacity-30 ${
                        edge
                          ? 'rounded-ot-sm bg-navy font-semibold text-white'
                          : inside
                            ? 'bg-ot-surface-2 text-ot-text'
                            : 'rounded-ot-sm text-ot-text hover:bg-ot-surface-2'
                      }`}
                    >
                      {d.getDate()}
                    </button>
                  );
                })}
                  </div>
                ))}
              </div>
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
      <FormValue name={name ? `${name}-start` : undefined} value={current.start} />
      <FormValue name={name ? `${name}-end` : undefined} value={current.end} />
    </>
  );
}
