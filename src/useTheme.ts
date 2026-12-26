'use client';

import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { toggleThemeReveal } from './theme.js';

export type Theme = 'light' | 'dark';

export interface UseThemeOptions {
  /** localStorage key for the saved choice. Defaults to `omega-theme`. */
  storageKey?: string;
}

export interface UseTheme {
  /** The theme that is showing now. */
  theme: Theme;
  /** Apply and remember a theme. */
  setTheme: (theme: Theme) => void;
  /** Flip the theme. Pass the click position to get the circular reveal. */
  toggle: (origin?: { x: number; y: number }) => void;
}

const DEFAULT_KEY = 'omega-theme';

const root = () => document.documentElement;

// Our own changes notify synchronously, so every hook instance updates in the same
// render pass. The MutationObserver covers changes made by anything else.
const listeners = new Set<() => void>();

function subscribe(notify: () => void) {
  listeners.add(notify);
  const observer = new MutationObserver(notify);
  observer.observe(root(), { attributes: true, attributeFilter: ['class'] });
  return () => {
    listeners.delete(notify);
    observer.disconnect();
  };
}

const read = (): Theme => (root().classList.contains('dark') ? 'dark' : 'light');

function systemPrefersDark(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function stored(key: string): Theme | null {
  try {
    const v = localStorage.getItem(key);
    return v === 'dark' || v === 'light' ? v : null;
  } catch {
    return null;
  }
}

function apply(theme: Theme) {
  root().classList.toggle('dark', theme === 'dark');
  listeners.forEach((notify) => notify());
}

/**
 * Light/dark theme through the `dark` class on `<html>`, remembered in localStorage.
 *
 * The class is the single source of truth, so it also stays correct when
 * something else changes it. With nothing saved, it follows the system setting
 * and keeps following it. Works with the inline pre-paint script from the
 * Dark mode docs (which avoids a flash), and also without it.
 */
export function useTheme({ storageKey = DEFAULT_KEY }: UseThemeOptions = {}): UseTheme {
  const theme = useSyncExternalStore(subscribe, read, () => 'light' as Theme);

  // Settle the initial theme, follow the system while nothing is saved, and sync other tabs.
  useEffect(() => {
    const saved = stored(storageKey);
    apply(saved ?? (systemPrefersDark() ? 'dark' : 'light'));

    const list = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    const onSystem = () => {
      if (!stored(storageKey)) apply(systemPrefersDark() ? 'dark' : 'light');
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key !== storageKey) return;
      const next = e.newValue === 'dark' || e.newValue === 'light' ? e.newValue : null;
      apply(next ?? (systemPrefersDark() ? 'dark' : 'light'));
    };
    list?.addEventListener('change', onSystem);
    window.addEventListener('storage', onStorage);
    return () => {
      list?.removeEventListener('change', onSystem);
      window.removeEventListener('storage', onStorage);
    };
  }, [storageKey]);

  const setTheme = useCallback(
    (next: Theme) => {
      apply(next);
      try {
        localStorage.setItem(storageKey, next);
      } catch {
        // storage unavailable: the theme still applies for this visit
      }
    },
    [storageKey],
  );

  const toggle = useCallback(
    (origin?: { x: number; y: number }) => {
      const next: Theme = read() === 'dark' ? 'light' : 'dark';
      if (origin) toggleThemeReveal(origin.x, origin.y, () => setTheme(next));
      else setTheme(next);
    },
    [setTheme],
  );

  return { theme, setTheme, toggle };
}
