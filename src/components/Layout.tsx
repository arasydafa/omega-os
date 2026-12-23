import type { ElementType, HTMLAttributes, ReactNode } from 'react';

type LayoutTag = 'div' | 'section' | 'article' | 'aside' | 'header' | 'footer' | 'main' | 'nav' | 'ul' | 'ol';

/** Spacing steps from the OmegaOS scale: 1=4px 2=8px 3=12px 4=16px 6=24px 8=32px. 0 is no gap. */
export type StackGap = 0 | 1 | 2 | 3 | 4 | 6 | 8;
export type StackDirection = 'column' | 'row';
export type StackAlign = 'start' | 'center' | 'end' | 'stretch';
export type StackJustify = 'start' | 'center' | 'end' | 'between';

export interface StackProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  children?: ReactNode;
  /** Main axis. `column` stacks vertically, `row` lays out horizontally. */
  direction?: StackDirection;
  gap?: StackGap;
  /** Cross-axis alignment. */
  align?: StackAlign;
  /** Main-axis distribution. */
  justify?: StackJustify;
  /** Let items wrap onto the next line. */
  wrap?: boolean;
  /** Element to render. Use `ul`/`ol` for lists, `nav` for navigation. */
  as?: LayoutTag;
}

// Full class names so Tailwind can see them when it scans the package.
const GAP: Record<StackGap, string> = {
  0: 'gap-0',
  1: 'gap-ot-1',
  2: 'gap-ot-2',
  3: 'gap-ot-3',
  4: 'gap-ot-4',
  6: 'gap-ot-6',
  8: 'gap-ot-8',
};
const ALIGN: Record<StackAlign, string> = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  stretch: 'items-stretch',
};
const JUSTIFY: Record<StackJustify, string> = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
  between: 'justify-between',
};

export function Stack({
  children,
  direction = 'column',
  gap = 4,
  align = 'stretch',
  justify = 'start',
  wrap = false,
  as = 'div',
  className = '',
  ...rest
}: StackProps) {
  const Tag = as as ElementType;
  return (
    <Tag
      className={`flex ${direction === 'row' ? 'flex-row' : 'flex-col'} ${GAP[gap]} ${ALIGN[align]} ${JUSTIFY[justify]} ${wrap ? 'flex-wrap' : ''} ${className}`.replace(/\s+/g, ' ').trim()}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export type ContainerSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

export interface ContainerProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  children?: ReactNode;
  /** Max width: sm 576px, md 768px, lg 1024px, xl 1280px, full none. */
  size?: ContainerSize;
  /** Side padding that grows with the screen. Turn off when nesting. */
  padded?: boolean;
  as?: LayoutTag;
}

const SIZE: Record<ContainerSize, string> = {
  sm: 'max-w-xl',
  md: 'max-w-3xl',
  lg: 'max-w-5xl',
  xl: 'max-w-7xl',
  full: 'max-w-none',
};

export function Container({ children, size = 'lg', padded = true, as = 'div', className = '', ...rest }: ContainerProps) {
  const Tag = as as ElementType;
  return (
    <Tag className={`mx-auto w-full ${SIZE[size]} ${padded ? 'px-ot-4 md:px-ot-6' : ''} ${className}`.replace(/\s+/g, ' ').trim()} {...rest}>
      {children}
    </Tag>
  );
}
