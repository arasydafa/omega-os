'use client';

import { useSyncExternalStore } from 'react';

/** Tailwind's default breakpoints, which the OmegaOS preset keeps. `base` is anything narrower than `sm`. */
export const BREAKPOINTS = [
  { name: 'base', min: 0 },
  { name: 'sm', min: 640 },
  { name: 'md', min: 768 },
  { name: 'lg', min: 1024 },
  { name: 'xl', min: 1280 },
  { name: '2xl', min: 1536 },
] as const;

export type Breakpoint = (typeof BREAKPOINTS)[number]['name'];

const canMatch = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function';

/**
 * True while the CSS media query matches. Returns false on the server and in
 * environments without `matchMedia`, then updates after mount.
 */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      if (!canMatch()) return () => undefined;
      const list = window.matchMedia(query);
      list.addEventListener('change', notify);
      return () => list.removeEventListener('change', notify);
    },
    () => (canMatch() ? window.matchMedia(query).matches : false),
    () => false,
  );
}

/**
 * The widest Tailwind breakpoint the viewport has reached (`base`, `sm` ... `2xl`).
 * Mobile first: `useBreakpoint() === 'md'` means 768px up to just under 1024px.
 */
export function useBreakpoint(): Breakpoint {
  return useSyncExternalStore(
    (notify) => {
      if (!canMatch()) return () => undefined;
      const lists = BREAKPOINTS.filter((b) => b.min > 0).map((b) => window.matchMedia(`(min-width: ${b.min}px)`));
      lists.forEach((l) => l.addEventListener('change', notify));
      return () => lists.forEach((l) => l.removeEventListener('change', notify));
    },
    () => {
      if (!canMatch()) return 'base';
      let current: Breakpoint = 'base';
      for (const b of BREAKPOINTS) if (window.matchMedia(`(min-width: ${b.min}px)`).matches) current = b.name;
      return current;
    },
    () => 'base',
  );
}
