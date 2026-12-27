'use client';

import { forwardRef, useState } from 'react';
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react';

interface LabeledControlProps {
  label: ReactNode;
  description?: ReactNode;
  className?: string;
  /** Receives the new checked state, the same shape as Switch's onChange. `onChange` still gets the event. */
  onCheckedChange?: (checked: boolean) => void;
}

function ControlShell({
  label,
  description,
  className = '',
  children,
}: Omit<LabeledControlProps, 'onCheckedChange'> & { children: ReactNode }) {
  return (
    <label className={`flex cursor-pointer items-start gap-2.5 font-sans ${className}`}>
      {children}
      <span className="min-w-0">
        <span className="block text-sm font-medium text-ot-text">{label}</span>
        {description ? <span className="mt-0.5 block text-[13px] text-ot-muted">{description}</span> : null}
      </span>
    </label>
  );
}

export interface RadioProps extends InputHTMLAttributes<HTMLInputElement>, LabeledControlProps {}

export const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio(
  { label, description, className = '', onChange, onCheckedChange, ...rest },
  ref,
) {
  return (
    <ControlShell label={label} description={description} className={className}>
      <input
        ref={ref}
        type="radio"
        className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-navy disabled:cursor-not-allowed disabled:opacity-50"
        onChange={(e) => {
          onChange?.(e);
          onCheckedChange?.(e.target.checked);
        }}
        {...rest}
      />
    </ControlShell>
  );
});

export interface CheckboxProps extends InputHTMLAttributes<HTMLInputElement>, LabeledControlProps {}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, description, className = '', onChange, onCheckedChange, ...rest },
  ref,
) {
  return (
    <ControlShell label={label} description={description} className={className}>
      <input
        ref={ref}
        type="checkbox"
        className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-navy disabled:cursor-not-allowed disabled:opacity-50"
        onChange={(e) => {
          onChange?.(e);
          onCheckedChange?.(e.target.checked);
        }}
        {...rest}
      />
    </ControlShell>
  );
});

export interface SwitchProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange' | 'onClick' | 'value' | 'defaultValue' | 'role' | 'type' | 'children'> {
  /** Controlled value. Omit it (and use `defaultChecked`) for an uncontrolled switch. */
  checked?: boolean;
  defaultChecked?: boolean;
  /** Receives the new state. (Checkbox and Radio offer the same through `onCheckedChange`.) */
  onChange?: (checked: boolean) => void;
  label?: ReactNode;
  disabled?: boolean;
  className?: string;
  /** With `name`, a hidden input is submitted with a plain form while the switch is on. Defaults to "on". */
  value?: string;
}

export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(function Switch(
  {
    checked: checkedProp,
    defaultChecked = false,
    onChange,
    label,
    disabled = false,
    className = '',
    name,
    value = 'on',
    'aria-label': ariaLabel,
    ...rest
  },
  ref,
) {
  const [inner, setInner] = useState(defaultChecked);
  const checked = checkedProp ?? inner;
  return (
    <label className={`inline-flex cursor-pointer items-center gap-2.5 font-sans ${className}`}>
      <button
        {...rest}
        ref={ref}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={ariaLabel ?? (typeof label === 'string' ? label : undefined)}
        disabled={disabled}
        onClick={() => {
          if (checkedProp === undefined) setInner(!checked);
          onChange?.(!checked);
        }}
        className={`flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
          checked ? 'bg-navy' : 'bg-ot-surface-2'
        }`}
      >
        <span
          aria-hidden
          className={`h-5 w-5 rounded-full bg-white shadow-ot-sm transition-transform ${
            checked ? 'translate-x-5 rtl:-translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
      {name && checked ? <input type="hidden" name={name} value={value} /> : null}
      {label ? <span className="text-sm font-medium text-ot-text">{label}</span> : null}
    </label>
  );
});
