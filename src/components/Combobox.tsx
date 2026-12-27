'use client';

import { useMessages } from '../messages.js';
import { useId, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { Check, ChevronDown, X } from 'lucide-react';
import { FormValue } from './FormValue.js';
import { controlProps, splitControlAttrs } from '../native.js';
import type { RootAttrs } from '../native.js';

export interface ComboboxOption {
  value: string;
  label: string;
}

export interface ComboboxProps extends RootAttrs {
  /** Submits the selected value through a plain form (hidden input). */
  name?: string;
  options: ComboboxOption[];
  value?: string | null;
  defaultValue?: string | null;
  /** Receives the chosen value, or `null` when it is cleared (see `clearable`). */
  onChange?: (value: string | null) => void;
  /** Shows a button that clears the selection and reports `null`. */
  clearable?: boolean;
  label?: ReactNode;
  placeholder?: string;
  helper?: string;
  error?: string;
  disabled?: boolean;
  className?: string;
}

export function Combobox({
  name,
  options,
  value,
  defaultValue = null,
  onChange,
  clearable = false,
  label,
  placeholder = 'Select…',
  helper,
  error,
  disabled = false,
  className = '',
  ...rest
}: ComboboxProps) {
  const m = useMessages();
  const { control, root } = splitControlAttrs(rest);
  const fieldId = useId();
  const inputId = control.id ?? fieldId;
  const listId = `${fieldId}-list`;
  const messageId = `${fieldId}-msg`;
  const optionId = (i: number) => `${fieldId}-opt-${i}`;
  const [inner, setInner] = useState<string | null>(defaultValue);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const current = value !== undefined ? value : inner;
  const selected = options.find((o) => o.value === current) ?? null;
  const filtered = options.filter((o) => o.label.toLowerCase().includes(query.toLowerCase()));

  const close = () => {
    setOpen(false);
    setQuery('');
    setHighlight(0);
  };

  const pick = (val: string | null) => {
    if (value === undefined) setInner(val);
    onChange?.(val);
    close();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' && !open) {
      e.preventDefault();
      setOpen(true);
      return;
    }
    if (e.key === 'Escape') {
      if (open) {
        // Closes the list only; an enclosing Modal stays open.
        e.stopPropagation();
        e.nativeEvent.stopImmediatePropagation?.();
        close();
      }
      return;
    }
    if (!open || filtered.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlight((h) => (h + 1) % filtered.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlight((h) => (h - 1 + filtered.length) % filtered.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      pick(filtered[highlight].value);
    }
  };

  return (
    <>
      <div {...root}
        ref={rootRef}
        onBlur={(e) => {
          root.onBlur?.(e);
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) close();
        }}
        className={className}
      >
        {label ? (
          <label htmlFor={inputId} className="mb-1.5 block font-sans text-[13px] font-semibold text-ot-text">
            {label}
          </label>
        ) : null}
        <div className="relative">
          <input
            id={inputId}
            {...controlProps(control, { describedBy: error || helper ? messageId : undefined, invalid: !!error })}
            role="combobox"
            aria-expanded={open && !disabled && filtered.length > 0}
            aria-autocomplete="list"
            aria-controls={open && !disabled && filtered.length > 0 ? listId : undefined}
            aria-activedescendant={open && !disabled && filtered.length > 0 ? optionId(highlight) : undefined}
            autoComplete="off"
            value={open ? query : (selected?.label ?? '')}
            placeholder={placeholder}
            disabled={disabled}
            onChange={(e) => {
              setQuery(e.target.value);
              setHighlight(0);
              setOpen(true);
            }}
            onFocus={() => {
              if (!disabled) setOpen(true);
            }}
            onKeyDown={onKeyDown}
            className={`h-10 w-full rounded-ot-md border bg-ot-bg ${clearable && selected ? 'pe-16' : 'pe-9'} font-sans text-sm text-ot-text outline-none transition-shadow placeholder:text-ot-muted focus:border-navy focus:shadow-ot-ring ${
              error ? 'border-danger focus:border-danger' : 'border-ot-border'
            } px-3 disabled:cursor-not-allowed disabled:opacity-50`}
          />
          {clearable && selected && !disabled ? (
            <button
              type="button"
              aria-label={m.clearSelection}
              onClick={() => pick(null)}
              className="absolute end-9 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-ot-sm text-ot-muted transition-colors hover:bg-ot-surface-2 hover:text-ot-text"
            >
              <X size={14} aria-hidden />
            </button>
          ) : null}
          <ChevronDown
            size={16}
            aria-hidden
            className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-ot-muted"
          />
          {open && !disabled && filtered.length === 0 ? (
            <div
              role="status"
              className="ot-anim-pop-in absolute inset-x-0 top-[calc(100%+8px)] z-ot-dropdown rounded-ot-md border border-ot-border bg-ot-surface px-4 py-3 font-sans text-sm text-ot-muted shadow-ot-md"
            >
              {m.noMatches}
            </div>
          ) : null}
          {open && !disabled && filtered.length > 0 ? (
            <ul
              id={listId}
              role="listbox"
              aria-label={typeof label === 'string' ? label : m.options}
              className="ot-anim-pop-in absolute inset-x-0 top-[calc(100%+8px)] z-ot-dropdown grid max-h-56 gap-0.5 overflow-y-auto rounded-ot-md border border-ot-border bg-ot-surface p-1.5 shadow-ot-md"
            >
              {filtered.map((o, i) => (
                <li key={o.value} role="presentation">
                  <button
                    id={optionId(i)}
                    type="button"
                    tabIndex={-1}
                    role="option"
                    aria-selected={current === o.value}
                    onMouseEnter={() => setHighlight(i)}
                    onClick={() => pick(o.value)}
                    className={`flex w-full items-center gap-2 rounded-ot-sm px-2.5 py-2 text-start font-sans text-sm transition-colors ${
                      i === highlight ? 'bg-ot-surface-2 text-ot-text' : 'text-ot-muted'
                    } ${current === o.value ? 'font-semibold text-navy-text' : ''}`}
                  >
                    <span className="min-w-0 flex-1 truncate">{o.label}</span>
                    {current === o.value ? <Check size={14} aria-hidden className="shrink-0" /> : null}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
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
      <FormValue name={name} value={current} />
    </>
  );
}

