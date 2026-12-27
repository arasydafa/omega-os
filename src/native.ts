import type { HTMLAttributes } from 'react';

/**
 * Native attributes a composite control forwards to its root element (`id`, `data-*`, `aria-*`, `style`,
 * handlers). Names the controls define themselves, and `role`, are left out so they keep their meaning.
 */
export type RootAttrs = Omit<
  HTMLAttributes<HTMLDivElement>,
  'onChange' | 'defaultValue' | 'placeholder' | 'children' | 'title' | 'role' | 'color' | 'content'
>;
