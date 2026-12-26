'use client';

import { useId, useState } from 'react';
import type { ReactNode } from 'react';
import { Radio } from './Choice.js';

export interface RadioGroupOption {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
}

export interface RadioGroupProps {
  options: RadioGroupOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Group name for the radios. Generated when omitted. */
  name?: string;
  /** Visible legend for the group. */
  label?: ReactNode;
  helper?: ReactNode;
  /** Error text. Turns the legend description into an alert. */
  error?: ReactNode;
  direction?: 'column' | 'row';
  disabled?: boolean;
  className?: string;
}

export function RadioGroup({
  options,
  value,
  defaultValue,
  onChange,
  name,
  label,
  helper,
  error,
  direction = 'column',
  disabled = false,
  className = '',
}: RadioGroupProps) {
  const autoName = useId();
  const messageId = `${autoName}-msg`;
  const [inner, setInner] = useState(defaultValue);
  const current = value ?? inner;
  return (
    <fieldset
      className={`m-0 min-w-0 border-0 p-0 font-sans ${className}`}
      aria-describedby={error || helper ? messageId : undefined}
      aria-invalid={error ? true : undefined}
      disabled={disabled}
    >
      {label ? <legend className="mb-2 p-0 text-[13px] font-semibold text-ot-text">{label}</legend> : null}
      <div className={`flex gap-3 ${direction === 'column' ? 'flex-col' : 'flex-row flex-wrap gap-x-6'}`}>
        {options.map((o) => (
          <Radio
            key={o.value}
            name={name ?? autoName}
            value={o.value}
            label={o.label}
            description={o.description}
            disabled={disabled || o.disabled}
            checked={current === o.value}
            onChange={() => {
              if (value === undefined) setInner(o.value);
              onChange?.(o.value);
            }}
          />
        ))}
      </div>
      {error ? (
        <p id={messageId} role="alert" className="mt-1.5 text-[13px] text-danger">
          {error}
        </p>
      ) : helper ? (
        <p id={messageId} className="mt-1.5 text-[13px] text-ot-muted">
          {helper}
        </p>
      ) : null}
    </fieldset>
  );
}
