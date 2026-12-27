'use client';

import { useId } from 'react';
import type { ReactNode } from 'react';

export interface FieldControlProps {
  id: string;
  'aria-describedby': string | undefined;
  'aria-invalid': true | undefined;
  'aria-required': true | undefined;
}

export interface FieldProps {
  label: ReactNode;
  /** Muted helper text under the control. Hidden when `error` is set. */
  helper?: ReactNode;
  /** Error text under the control. Announced to screen readers. */
  error?: ReactNode;
  /** Marks the label with an asterisk and the control as required. */
  required?: boolean;
  /** Spread the argument onto your control: `{(a) => <input {...a} />}`. */
  children: (control: FieldControlProps) => ReactNode;
  className?: string;
}

/**
 * Label, helper and error text for any control, including third-party ones and
 * the result of react-hook-form's `register`. The built-in inputs already do
 * this themselves; use Field for everything else.
 */
export function Field({ label, helper, error, required = false, children, className = '' }: FieldProps) {
  const fieldId = useId();
  const messageId = `${fieldId}-msg`;
  const hasMessage = !!error || !!helper;
  return (
    <div className={className}>
      <label htmlFor={fieldId} className="mb-1.5 block font-sans text-[13px] font-semibold text-ot-text">
        {label}
        {required ? (
          <span aria-hidden className="ms-0.5 text-danger">
            *
          </span>
        ) : null}
      </label>
      {children({
        id: fieldId,
        'aria-describedby': hasMessage ? messageId : undefined,
        'aria-invalid': error ? true : undefined,
        'aria-required': required ? true : undefined,
      })}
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
  );
}
