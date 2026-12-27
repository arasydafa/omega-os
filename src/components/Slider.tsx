'use client';

import { forwardRef, useId, useState } from 'react';
import type { InputHTMLAttributes, ReactNode } from 'react';
import { useMessages } from '../messages.js';

export interface SliderProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'onChange' | 'value' | 'defaultValue' | 'type' | 'min' | 'max' | 'step' | 'disabled' | 'className'
  > {
  label?: ReactNode;
  min?: number;
  max?: number;
  step?: number;
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  showValue?: boolean;
  disabled?: boolean;
  className?: string;
}

export const Slider = forwardRef<HTMLInputElement, SliderProps>(function Slider(
  {
    label,
    min = 0,
    max = 100,
    step = 1,
    value,
    defaultValue,
    onChange,
    showValue = true,
    disabled = false,
    className = '',
    ...rest
  },
  ref,
) {
  const m = useMessages();
  const labelId = useId();
  const [inner, setInner] = useState(defaultValue ?? min);
  const current = value ?? inner;
  return (
    <div className={`font-sans ${className}`}>
      {label || showValue ? (
        <div className="mb-1.5 flex items-center justify-between text-[13px]">
          {label ? (
            <span id={labelId} className="font-semibold text-ot-text">
              {label}
            </span>
          ) : (
            <span />
          )}
          {showValue ? <span className="font-mono text-ot-muted">{current}</span> : null}
        </div>
      ) : null}
      <input
        aria-label={label ? undefined : m.slider}
        aria-labelledby={label ? labelId : undefined}
        {...rest}
        ref={ref}
        type="range"
        min={min}
        max={max}
        step={step}
        value={current}
        disabled={disabled}
        onChange={(e) => {
          const next = Number(e.target.value);
          if (value === undefined) setInner(next);
          onChange?.(next);
        }}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-ot-surface-2 accent-navy disabled:cursor-not-allowed disabled:opacity-50"
      />
    </div>
  );
});
