'use client';

import { useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { isRtl } from '../direction.js';

export interface SegmentOption {
  value: string;
  label: ReactNode;
  /** Leading icon (14px). Use lucide-react, never emoji. */
  icon?: ReactNode;
  disabled?: boolean;
}

export type SegmentedControlSize = 'sm' | 'md';

export interface SegmentedControlProps {
  options: SegmentOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Accessible name for the group. */
  label?: string;
  size?: SegmentedControlSize;
  className?: string;
}

/** A single-choice switcher for 2 to 5 short options, such as a view mode. */
export function SegmentedControl({
  options,
  value,
  defaultValue,
  onChange,
  label = 'Options',
  size = 'md',
  className = '',
}: SegmentedControlProps) {
  const first = options.find((o) => !o.disabled)?.value;
  const [inner, setInner] = useState(defaultValue ?? first);
  const current = value ?? inner;
  const listRef = useRef<HTMLDivElement>(null);

  const select = (v: string) => {
    if (value === undefined) setInner(v);
    onChange?.(v);
  };

  const onKeyDown = (e: KeyboardEvent, v: string) => {
    const enabled = options.filter((o) => !o.disabled);
    const i = enabled.findIndex((o) => o.value === v);
    let next: number;
    const rtl = isRtl(e.currentTarget as Element);
    const fwd = rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = rtl ? 'ArrowRight' : 'ArrowLeft';
    if (e.key === fwd || e.key === 'ArrowDown') next = (i + 1) % enabled.length;
    else if (e.key === back || e.key === 'ArrowUp') next = (i - 1 + enabled.length) % enabled.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = enabled.length - 1;
    else return;
    e.preventDefault();
    const target = enabled[next];
    if (!target) return;
    select(target.value);
    listRef.current?.querySelector<HTMLElement>(`[data-value="${CSS.escape(target.value)}"]`)?.focus();
  };

  return (
    <div
      ref={listRef}
      role="radiogroup"
      aria-label={label}
      className={`inline-flex gap-0.5 rounded-ot-md border border-ot-border bg-ot-surface p-0.5 font-sans ${className}`}
    >
      {options.map((o) => {
        const active = o.value === current;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            data-value={o.value}
            tabIndex={active ? 0 : -1}
            disabled={o.disabled}
            onClick={() => select(o.value)}
            onKeyDown={(e) => onKeyDown(e, o.value)}
            className={`inline-flex items-center gap-1.5 rounded-ot-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
              size === 'sm' ? 'h-7 px-2.5 text-xs' : 'h-8 px-3 text-[13px]'
            } ${active ? 'bg-navy text-white' : 'text-ot-muted hover:text-ot-text'}`}
          >
            {o.icon}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
