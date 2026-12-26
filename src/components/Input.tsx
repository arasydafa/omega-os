'use client';

import { forwardRef, useId } from 'react';
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';

interface FieldMeta {
  label?: ReactNode;
  /** Muted helper text under the field. Hidden when `error` is set. */
  helper?: ReactNode;
  /** Error text under the field. Turns the border maroon. */
  error?: ReactNode;
  className?: string;
}

const CONTROL =
  'h-10 w-full rounded-ot-md border bg-ot-bg px-3 font-sans text-sm text-ot-text outline-none transition-shadow placeholder:text-ot-muted focus:shadow-ot-ring';

function FieldShell({
  fieldId,
  messageId,
  label,
  helper,
  error,
  className = '',
  children,
}: FieldMeta & { fieldId: string; messageId: string; children: ReactNode }) {
  return (
    <div className={className}>
      {label ? (
        <label htmlFor={fieldId} className="mb-1.5 block font-sans text-[13px] font-semibold text-ot-text">
          {label}
        </label>
      ) : null}
      {children}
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

export interface InputProps extends InputHTMLAttributes<HTMLInputElement>, FieldMeta {
  /** Leading icon (16px). Use lucide-react, never emoji. */
  icon?: ReactNode;
}

function describedBy(existing: string | undefined, messageId: string, has: boolean) {
  return [existing, has ? messageId : undefined].filter(Boolean).join(' ') || undefined;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, helper, error, icon, className = '', id, ...rest },
  ref,
) {
  const fieldId = useId();
  const messageId = `${fieldId}-msg`;
  const controlId = id ?? fieldId;
  return (
    <FieldShell fieldId={controlId} messageId={messageId} label={label} helper={helper} error={error} className={className}>
      <div className="relative">
        {icon ? (
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ot-muted [&>svg]:block">
            {icon}
          </span>
        ) : null}
        <input
          ref={ref}
          id={controlId}
          className={`${CONTROL} ${icon ? 'pl-9' : ''} ${
            error ? 'border-danger focus:border-danger' : 'border-ot-border focus:border-navy'
          } disabled:cursor-not-allowed disabled:opacity-50`}
          aria-invalid={error ? true : undefined}
          {...rest}
          aria-describedby={describedBy(rest['aria-describedby'], messageId, !!(error || helper))}
        />
      </div>
    </FieldShell>
  );
});

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement>, FieldMeta {}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, helper, error, className = '', id, ...rest },
  ref,
) {
  const fieldId = useId();
  const messageId = `${fieldId}-msg`;
  const controlId = id ?? fieldId;
  return (
    <FieldShell fieldId={controlId} messageId={messageId} label={label} helper={helper} error={error} className={className}>
      <textarea
        ref={ref}
        id={controlId}
        rows={3}
        className={`min-h-[72px] w-full resize-y rounded-ot-md border bg-ot-bg px-3 py-2.5 font-sans text-sm text-ot-text outline-none transition-shadow placeholder:text-ot-muted focus:shadow-ot-ring ${
          error ? 'border-danger focus:border-danger' : 'border-ot-border focus:border-navy'
        } disabled:cursor-not-allowed disabled:opacity-50`}
        aria-invalid={error ? true : undefined}
        {...rest}
        aria-describedby={describedBy(rest['aria-describedby'], messageId, !!(error || helper))}
      />
    </FieldShell>
  );
});

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement>, FieldMeta {}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, helper, error, className = '', children, id, ...rest },
  ref,
) {
  const fieldId = useId();
  const messageId = `${fieldId}-msg`;
  const controlId = id ?? fieldId;
  return (
    <FieldShell fieldId={controlId} messageId={messageId} label={label} helper={helper} error={error} className={className}>
      <div className="relative">
        <select
          ref={ref}
          id={controlId}
          className={`${CONTROL} appearance-none pr-9 ${
            error ? 'border-danger focus:border-danger' : 'border-ot-border focus:border-navy'
          } disabled:cursor-not-allowed disabled:opacity-50`}
          aria-invalid={error ? true : undefined}
          {...rest}
          aria-describedby={describedBy(rest['aria-describedby'], messageId, !!(error || helper))}
        >
          {children}
        </select>
        <ChevronDown
          size={16}
          aria-hidden
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ot-muted"
        />
      </div>
    </FieldShell>
  );
});
