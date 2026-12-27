import { forwardRef } from 'react';
import type { ButtonHTMLAttributes, MouseEvent, ReactNode } from 'react';
import { Spinner } from './Spinner.js';

export type ButtonVariant = 'primary' | 'secondary' | 'solid' | 'danger' | 'ghost' | 'inverse' | 'inverse-outline';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Leading icon (16px). Use lucide-react, never emoji. */
  icon?: ReactNode;
  /** Shows a spinner and disables the button. */
  loading?: boolean;
  /** Renders a link that looks like the button (navigation, middle-click, open in new tab). The `ref` is then the anchor element. */
  href?: string;
  /** Link only: where to open it, e.g. `_blank`. `rel="noopener noreferrer"` is added for `_blank` unless you set `rel`. */
  target?: string;
  /** Link only. */
  rel?: string;
}

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-navy text-white hover:bg-navy-600',
  secondary: 'bg-transparent border-ot-border text-ot-text hover:bg-ot-surface',
  solid: 'bg-ot-surface-2 border-ot-border text-ot-text hover:bg-ot-border',
  danger: 'bg-maroon text-white hover:bg-maroon-600',
  ghost: 'bg-transparent text-ot-muted hover:bg-ot-surface hover:text-ot-text',
  // For use on navy or other dark fills, in both themes.
  inverse: 'bg-white text-navy hover:bg-white/90',
  'inverse-outline': 'bg-transparent border-white/40 text-white hover:bg-white/10',
};

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-[13px] rounded-ot-sm',
  md: 'h-10 px-4 text-sm rounded-ot-md',
  lg: 'h-12 px-6 text-base rounded-ot-md',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', icon, loading = false, disabled, className = '', children, href, target, rel, ...rest },
  ref,
) {
  const isDisabled = disabled || loading;
  const classes = `inline-flex items-center justify-center gap-2 border border-transparent font-sans font-semibold transition-colors ${
    isDisabled ? 'opacity-50 cursor-not-allowed' : ''
  } ${VARIANTS[variant]} ${SIZES[size]} ${className}`;
  if (href !== undefined) {
    // A link cannot be disabled, so it is marked, taken out of the tab order and made inert.
    const { type: _type, onClick, ...anchorRest } = rest;
    void _type;
    return (
      <a
        ref={ref as never}
        href={isDisabled ? undefined : href}
        target={target}
        rel={rel ?? (target === '_blank' ? 'noopener noreferrer' : undefined)}
        aria-disabled={isDisabled || undefined}
        tabIndex={isDisabled ? -1 : undefined}
        className={`${classes} no-underline`}
        {...(anchorRest as object)}
        onClick={(e) => {
          if (isDisabled) e.preventDefault();
          else onClick?.(e as unknown as MouseEvent<HTMLButtonElement>);
        }}
      >
        {loading ? <Spinner size={16} /> : icon}
        {children}
      </a>
    );
  }
  return (
    <button
      ref={ref}
      type="button"
      disabled={isDisabled}
      className={`${classes} disabled:opacity-50 disabled:cursor-not-allowed`}
      {...rest}
    >
      {loading ? <Spinner size={16} /> : icon}
      {children}
    </button>
  );
});
