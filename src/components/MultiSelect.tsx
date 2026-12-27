'use client';

import { useMessages } from '../messages.js';
import { useId, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { Check, ChevronDown, X } from 'lucide-react';
import { FormValue } from './FormValue.js';
import { controlProps, splitControlAttrs } from '../native.js';
import type { RootAttrs } from '../native.js';

export interface MultiSelectOption {
  value: string;
  label: string;
}

export interface MultiSelectProps extends RootAttrs {
  /** Submits every selected value under this name (one hidden input each). */
  name?: string;
  options: MultiSelectOption[];
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  label?: ReactNode;
  placeholder?: string;
  helper?: string;
  error?: string;
  disabled?: boolean;
  className?: string;
}

export function MultiSelect({
  name,
  options,
  value,
  defaultValue = [],
  onChange,
  label,
  placeholder = 'Select…',
  helper,
  error,
  disabled = false,
  className = '',
  ...rest
}: MultiSelectProps) {
  const m = useMessages();
  const { control, root } = splitControlAttrs(rest);
  const fieldId = useId();
  const inputId = control.id ?? fieldId;
  const listId = `${fieldId}-list`;
  const messageId = `${fieldId}-msg`;
  const optionId = (i: number) => `${fieldId}-opt-${i}`;
  const [inner, setInner] = useState<string[]>(defaultValue);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const current = value !== undefined ? value : inner;
  const filtered = options.filter((o) => o.label.toLowerCase().includes(query.toLowerCase()));
  const labelOf = (v: string) => options.find((o) => o.value === v)?.label ?? v;

  const commit = (next: string[]) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  const toggle = (val: string) =>
    commit(current.includes(val) ? current.filter((v) => v !== val) : [...current, val]);

  const close = () => {
    setOpen(false);
    setQuery('');
    setHighlight(0);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' && !open) {
      e.preventDefault();
      setOpen(true);
      return;
    }
    if (e.key === 'Escape') {
      if (open) {
        e.stopPropagation();
        e.nativeEvent.stopImmediatePropagation?.();
        close();
      }
      return;
    }
    if (e.key === 'Backspace' && query === '' && current.length > 0) {
      commit(current.slice(0, -1));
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
      toggle(filtered[highlight].value);
    }
  };

  return (
    <>
      <div {...root}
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
          <div
            onClick={() => inputRef.current?.focus()}
            className={`flex min-h-10 flex-wrap items-center gap-1.5 rounded-ot-md border bg-ot-bg py-1.5 ps-2 pe-9 transition-shadow focus-within:border-navy focus-within:shadow-ot-ring ${
              error ? 'border-danger focus-within:border-danger' : 'border-ot-border'
            } ${disabled ? 'cursor-not-allowed bg-ot-surface-2' : ''}`}
          >
            {current.map((v) => (
              <span
                key={v}
                className={`inline-flex items-center gap-1 rounded-ot-sm px-2 py-0.5 font-sans text-xs font-semibold ${
                  disabled ? 'bg-ot-border text-ot-text' : 'bg-navy text-white'
                }`}
              >
                {labelOf(v)}
                {disabled ? null : (
                  <button
                    type="button"
                    aria-label={m.remove(labelOf(v))}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggle(v);
                    }}
                    className="rounded-[2px] outline-none hover:opacity-80 focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <X size={12} aria-hidden />
                  </button>
                )}
              </span>
            ))}
            <input
              ref={inputRef}
              id={inputId}
              {...controlProps(control, { describedBy: error || helper ? messageId : undefined, invalid: !!error })}
              role="combobox"
              aria-expanded={open && !disabled && filtered.length > 0}
              aria-autocomplete="list"
              aria-controls={open && !disabled && filtered.length > 0 ? listId : undefined}
              aria-activedescendant={open && !disabled && filtered.length > 0 ? optionId(highlight) : undefined}
              autoComplete="off"
              value={query}
              disabled={disabled}
              placeholder={current.length === 0 ? placeholder : ''}
              onChange={(e) => {
                setQuery(e.target.value);
                setHighlight(0);
                setOpen(true);
              }}
              onFocus={() => {
                if (!disabled) setOpen(true);
              }}
              onKeyDown={onKeyDown}
              className="h-6 min-w-[4rem] flex-1 bg-transparent px-1 font-sans text-sm text-ot-text outline-none placeholder:text-ot-muted"
            />
          </div>
          <ChevronDown
            size={16}
            aria-hidden
            className="pointer-events-none absolute end-3 top-5 -translate-y-1/2 text-ot-muted"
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
              aria-multiselectable="true"
              aria-label={typeof label === 'string' ? label : m.options}
              className="ot-anim-pop-in absolute inset-x-0 top-[calc(100%+8px)] z-ot-dropdown grid max-h-56 gap-0.5 overflow-y-auto rounded-ot-md border border-ot-border bg-ot-surface p-1.5 shadow-ot-md"
            >
              {filtered.map((o, i) => {
                const on = current.includes(o.value);
                return (
                  <li key={o.value} role="presentation">
                    <button
                      id={optionId(i)}
                      type="button"
                      tabIndex={-1}
                      role="option"
                      aria-selected={on}
                      onMouseDown={(e) => e.preventDefault()}
                      onMouseEnter={() => setHighlight(i)}
                      onClick={() => toggle(o.value)}
                      className={`flex w-full items-center gap-2 rounded-ot-sm px-2.5 py-2 text-start font-sans text-sm transition-colors ${
                        i === highlight ? 'bg-ot-surface-2 text-ot-text' : 'text-ot-muted'
                      } ${on ? 'font-semibold text-navy-text' : ''}`}
                    >
                      <span className="min-w-0 flex-1 truncate">{o.label}</span>
                      {on ? <Check size={14} aria-hidden className="shrink-0" /> : null}
                    </button>
                  </li>
                );
              })}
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
