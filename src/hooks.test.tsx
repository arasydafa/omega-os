import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useBreakpoint, useMediaQuery } from './useMediaQuery.js';
import { useTheme } from './useTheme.js';

/** jsdom has no matchMedia. This one understands min-width and prefers-color-scheme, and can change. */
function mockMatchMedia(initial: { width: number; dark: boolean }) {
  const state = { ...initial };
  const lists = new Set<{ notify: () => void }>();
  const evaluate = (q: string) => {
    const min = /\(min-width:\s*(\d+)px\)/.exec(q);
    if (min) return state.width >= Number(min[1]);
    if (q.includes('prefers-color-scheme: dark')) return state.dark;
    return false;
  };
  window.matchMedia = ((q: string) => {
    const handlers = new Set<() => void>();
    const entry = { notify: () => handlers.forEach((h) => h()) };
    lists.add(entry);
    return {
      media: q,
      get matches() {
        return evaluate(q);
      },
      addEventListener: (_: string, h: () => void) => handlers.add(h),
      removeEventListener: (_: string, h: () => void) => handlers.delete(h),
    } as unknown as MediaQueryList;
  }) as typeof window.matchMedia;
  return {
    set(next: Partial<typeof state>) {
      Object.assign(state, next);
      act(() => lists.forEach((l) => l.notify()));
    },
  };
}

/** The test runtime does not always provide a working localStorage, so use a small in-memory one. */
function memoryStorage(): Storage {
  const m = new Map<string, string>();
  return {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, String(v)),
    removeItem: (k) => void m.delete(k),
    clear: () => m.clear(),
    key: (i) => [...m.keys()][i] ?? null,
    get length() {
      return m.size;
    },
  };
}

const original = window.matchMedia;
beforeEach(() => {
  vi.stubGlobal('localStorage', memoryStorage());
});
afterEach(() => {
  window.matchMedia = original;
  document.documentElement.classList.remove('dark');
  document.documentElement.style.removeProperty('--ot-reveal-x');
  vi.unstubAllGlobals();
});

describe('useMediaQuery / useBreakpoint', () => {
  it('reports a matching query and follows changes', () => {
    const mm = mockMatchMedia({ width: 500, dark: false });
    const { result } = renderHook(() => useMediaQuery('(min-width: 768px)'));
    expect(result.current).toBe(false);
    mm.set({ width: 900 });
    expect(result.current).toBe(true);
  });

  it('is false when matchMedia does not exist', () => {
    // @ts-expect-error simulating an old environment
    window.matchMedia = undefined;
    expect(renderHook(() => useMediaQuery('(min-width: 1px)')).result.current).toBe(false);
    expect(renderHook(() => useBreakpoint()).result.current).toBe('base');
  });

  it.each([
    [300, 'base'],
    [640, 'sm'],
    [800, 'md'],
    [1100, 'lg'],
    [1300, 'xl'],
    [1600, '2xl'],
  ])('width %i is %s', (width, name) => {
    mockMatchMedia({ width, dark: false });
    expect(renderHook(() => useBreakpoint()).result.current).toBe(name);
  });

  it('updates when the window crosses a breakpoint', () => {
    const mm = mockMatchMedia({ width: 500, dark: false });
    const { result } = renderHook(() => useBreakpoint());
    expect(result.current).toBe('base');
    mm.set({ width: 1100 });
    expect(result.current).toBe('lg');
    mm.set({ width: 700 });
    expect(result.current).toBe('sm');
  });
});

describe('useTheme', () => {
  let mm: ReturnType<typeof mockMatchMedia>;
  beforeEach(() => {
    mm = mockMatchMedia({ width: 1200, dark: false });
  });

  it('reads the theme already on <html> (set by a pre-paint script)', () => {
    document.documentElement.classList.add('dark');
    localStorage.setItem('omega-theme', 'dark');
    expect(renderHook(() => useTheme()).result.current.theme).toBe('dark');
  });

  it('follows the system when nothing is saved, and keeps following it', () => {
    mm.set({ dark: true });
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe('dark');
    mm.set({ dark: false });
    expect(result.current.theme).toBe('light');
    expect(localStorage.getItem('omega-theme')).toBeNull();
  });

  it('a saved choice beats the system and ignores later system changes', () => {
    mm.set({ dark: true });
    localStorage.setItem('omega-theme', 'light');
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe('light');
    mm.set({ dark: false });
    mm.set({ dark: true });
    expect(result.current.theme).toBe('light');
  });

  it('setTheme and toggle apply the class and remember the choice', () => {
    const { result } = renderHook(() => useTheme());
    act(() => result.current.setTheme('dark'));
    expect(result.current.theme).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('omega-theme')).toBe('dark');
    act(() => result.current.toggle());
    expect(result.current.theme).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem('omega-theme')).toBe('light');
  });

  it('toggle with an origin still applies exactly once (no view transition in jsdom)', () => {
    const { result } = renderHook(() => useTheme());
    act(() => result.current.toggle({ x: 10, y: 20 }));
    expect(result.current.theme).toBe('dark');
    expect(document.documentElement.style.getPropertyValue('--ot-reveal-x')).toBe('10px');
  });

  it('keeps every hook instance in sync in the same pass', () => {
    const a = renderHook(() => useTheme());
    const b = renderHook(() => useTheme());
    act(() => a.result.current.setTheme('dark'));
    expect(b.result.current.theme).toBe('dark');
    act(() => b.result.current.toggle());
    expect(a.result.current.theme).toBe('light');
  });

  it('uses a custom storage key', () => {
    const { result } = renderHook(() => useTheme({ storageKey: 'my-app-theme' }));
    act(() => result.current.setTheme('dark'));
    expect(localStorage.getItem('my-app-theme')).toBe('dark');
    expect(localStorage.getItem('omega-theme')).toBeNull();
  });

  it('syncs a change made in another tab', () => {
    const { result } = renderHook(() => useTheme());
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: 'omega-theme', newValue: 'dark' }));
    });
    expect(result.current.theme).toBe('dark');
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: 'other', newValue: 'light' }));
    });
    expect(result.current.theme).toBe('dark');
  });

  it('still works when localStorage throws', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('denied');
      },
      setItem: () => {
        throw new Error('denied');
      },
    });
    const { result } = renderHook(() => useTheme());
    expect(() => act(() => result.current.setTheme('dark'))).not.toThrow();
    expect(result.current.theme).toBe('dark');
  });

  it('reflects a class change made by something else', () => {
    const { result } = renderHook(() => useTheme());
    act(() => {
      document.documentElement.classList.add('dark');
    });
    return vi.waitFor(() => expect(result.current.theme).toBe('dark'));
  });
});
