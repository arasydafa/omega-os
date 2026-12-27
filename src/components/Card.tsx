import type { HTMLAttributes, ReactNode } from 'react';

export type CardPadding = 'none' | 'md' | 'lg';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  padding?: CardPadding;
  className?: string;
}

const PADDING: Record<CardPadding, string> = {
  none: 'p-0',
  md: 'p-5',
  lg: 'p-6',
};

export function Card({ children, padding = 'md', className = '', ...rest }: CardProps) {
  return (
    <div {...rest} className={`rounded-ot-lg border border-ot-border bg-ot-surface font-sans ${PADDING[padding]} ${className}`}>
      {children}
    </div>
  );
}
