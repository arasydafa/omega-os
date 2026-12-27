'use client';

import { useState } from 'react';
import type { ReactNode } from 'react';

export interface ToggleGroupOption {
  value: string;
  label: ReactNode;
  /** Leading icon (16px). Use lucide-react, never emoji. */
  icon?: ReactNode;
  /** Accessible name for icon-only options. */
  ariaLabel?: string;
  disabled?: boolean;
}

export interface ToggleGroupProps {
  options: ToggleGroupOption[];
  /** Pressed values. */
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  /** Accessible name of the group. */
  label?: string;
  disabled?: boolean;
  className?: string;
}

/** Independent on/off buttons that sit together, such as Bold, Italic, Underline. */
export function ToggleGroup({
  options,
  value,
  defaultValue = [],
  onChange,
  label = 'Options',
  disabled = false,
  className = '',
}: ToggleGroupProps) {
  const [inner, setInner] = useState<string[]>(defaultValue);
  const current = value !== undefined ? value : inner;
  const toggle = (v: string) => {
    const next = current.includes(v) ? current.filter((x) => x !== v) : [...current, v];
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  return (
    <div role="group" aria-label={label} className={`inline-flex gap-1 rounded-ot-md border border-ot-border bg-ot-surface p-1 ${className}`}>
      {options.map((o) => {
        const on = current.includes(o.value);
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            aria-label={o.ariaLabel}
            disabled={disabled || o.disabled}
            onClick={() => toggle(o.value)}
            className={`inline-flex h-8 items-center gap-1.5 rounded-ot-sm px-2.5 font-sans text-[13px] font-semibold outline-none transition-colors focus-visible:shadow-ot-ring disabled:cursor-not-allowed disabled:opacity-50 ${
              on ? 'bg-navy text-white' : 'text-ot-muted hover:bg-ot-surface-2 hover:text-ot-text'
            }`}
          >
            {o.icon}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
