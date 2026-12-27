'use client';

import { useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { useMessages } from '../messages.js';
import { Star } from 'lucide-react';
import { isRtl } from '../direction.js';
import { FormValue } from './FormValue.js';
import type { RootAttrs } from '../native.js';

export interface RatingProps extends RootAttrs {
  /** Submits the rating through a plain form (nothing while 0). */
  name?: string;
  /** 0 means no rating. */
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  max?: number;
  /** Accessible name of the group. */
  label?: string;
  readOnly?: boolean;
  disabled?: boolean;
  className?: string;
}

export function Rating({
  name,
  value,
  defaultValue = 0,
  onChange,
  max = 5,
  label,
  readOnly = false,
  disabled = false,
  className = '',
  ...rest
}: RatingProps) {
  const m = useMessages();
  const id = useId();
  const [inner, setInner] = useState(defaultValue);
  const [hover, setHover] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const current = value !== undefined ? value : inner;
  const shown = hover ?? current;
  const inactive = readOnly || disabled;

  const set = (n: number) => {
    if (inactive) return;
    // Pressing the current value again clears the rating.
    const next = n === current ? 0 : n;
    if (value === undefined) setInner(next);
    onChange?.(next);
  };

  const focusStar = (n: number) => rootRef.current?.querySelector<HTMLElement>(`[data-star="${n}"]`)?.focus();

  const onKeyDown = (e: KeyboardEvent, n: number) => {
    if (inactive) return;
    const rtl = isRtl(e.currentTarget as Element);
    const fwd = rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = rtl ? 'ArrowRight' : 'ArrowLeft';
    const next =
      e.key === fwd || e.key === 'ArrowUp'
        ? Math.min(max, n + 1)
        : e.key === back || e.key === 'ArrowDown'
          ? Math.max(1, n - 1)
          : e.key === 'Home'
            ? 1
            : e.key === 'End'
              ? max
              : 0;
    if (next === 0) return;
    e.preventDefault();
    if (value === undefined) setInner(next);
    onChange?.(next);
    focusStar(next);
  };

  // One tab stop: the chosen star, or the first one when nothing is chosen.
  const tabStop = current > 0 ? current : 1;

  return (
    <>
      <div {...rest}
        ref={rootRef}
        role="radiogroup"
        aria-label={rest['aria-label'] ?? label ?? m.rating}
        aria-readonly={readOnly || undefined}
        aria-disabled={disabled || undefined}
        onMouseLeave={() => setHover(null)}
        className={`inline-flex gap-0.5 ${className}`}
      >
        {Array.from({ length: max }, (_, i) => i + 1).map((n) => {
          const filled = n <= shown;
          return (
            <button
              key={n}
              id={`${id}-${n}`}
              type="button"
              role="radio"
              data-star={n}
              aria-checked={current === n}
              aria-label={m.ratingValue(n, max)}
              tabIndex={n === tabStop ? 0 : -1}
              disabled={disabled}
              onClick={() => set(n)}
              onKeyDown={(e) => onKeyDown(e, n)}
              onMouseEnter={() => !inactive && setHover(n)}
              className={`grid h-7 w-7 place-items-center rounded-ot-sm outline-none transition-colors focus-visible:shadow-ot-ring disabled:cursor-not-allowed disabled:opacity-50 ${
                filled ? 'text-warning' : 'text-ot-muted'
              } ${inactive ? 'cursor-default' : ''}`}
            >
              <Star size={20} aria-hidden fill={filled ? 'currentColor' : 'none'} />
            </button>
          );
        })}
      </div>
      <FormValue name={name} value={current > 0 ? String(current) : null} />
    </>
  );
}
