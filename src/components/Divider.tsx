import type { ReactNode } from 'react';

export interface DividerProps {
  orientation?: 'horizontal' | 'vertical';
  /** Optional text in the middle of a horizontal divider. */
  children?: ReactNode;
  className?: string;
}

/** A thin rule between groups of content. Decorative unless it carries a label. */
export function Divider({ orientation = 'horizontal', children, className = '' }: DividerProps) {
  if (orientation === 'vertical') {
    return (
      <span
        role="separator"
        aria-orientation="vertical"
        className={`inline-block h-full min-h-4 w-px self-stretch bg-ot-border ${className}`}
      />
    );
  }
  if (children) {
    return (
      <div role="separator" className={`flex items-center gap-3 font-sans text-xs font-semibold text-ot-muted ${className}`}>
        <span aria-hidden className="h-px flex-1 bg-ot-border" />
        <span>{children}</span>
        <span aria-hidden className="h-px flex-1 bg-ot-border" />
      </div>
    );
  }
  return <hr className={`h-px w-full border-0 bg-ot-border ${className}`} />;
}
