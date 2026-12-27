import type { HTMLAttributes } from 'react';

/**
 * Native attributes a composite control forwards (`id`, `data-*`, `aria-*`, `style`, handlers). Names the
 * controls define themselves, and `role`, are left out so they keep their meaning.
 */
export type RootAttrs = Omit<
  HTMLAttributes<HTMLDivElement>,
  'onChange' | 'defaultValue' | 'placeholder' | 'children' | 'title' | 'role' | 'color' | 'content'
>;

export interface ControlAttrs {
  id?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean | 'true' | 'false' | 'grammar' | 'spelling';
  'aria-required'?: boolean | 'true' | 'false';
}

const CONTROL_KEYS = ['id', 'aria-label', 'aria-labelledby', 'aria-describedby', 'aria-invalid', 'aria-required'] as const;

/**
 * Composite controls have a wrapper and one focusable element. The attributes that name, describe or identify the
 * control (`id`, `aria-label`, `aria-labelledby`, `aria-describedby`, `aria-invalid`, `aria-required`) must land on
 * the focusable element, so `<label htmlFor>` and a `Field` work. Everything else goes to the wrapper.
 */
export function splitControlAttrs<T extends RootAttrs>(rest: T): { control: ControlAttrs; root: Omit<T, keyof ControlAttrs> } {
  const control: Record<string, unknown> = {};
  const root: Record<string, unknown> = { ...rest };
  for (const k of CONTROL_KEYS) {
    if (k in root) {
      control[k] = root[k];
      delete root[k];
    }
  }
  return { control: control as ControlAttrs, root: root as Omit<T, keyof ControlAttrs> };
}

/** Joins space-separated id lists, skipping empty ones. */
export function joinIds(...ids: (string | undefined)[]): string | undefined {
  const out = ids.filter(Boolean).join(' ');
  return out || undefined;
}

/** The naming and state attributes for the focusable element: the consumer's wins, ours fill the gaps. */
export function controlProps(control: ControlAttrs, own: { describedBy?: string; invalid?: boolean } = {}) {
  return {
    'aria-label': control['aria-label'],
    'aria-labelledby': control['aria-labelledby'],
    'aria-describedby': joinIds(control['aria-describedby'], own.describedBy),
    'aria-invalid': control['aria-invalid'] ?? (own.invalid ? true : undefined),
    'aria-required': control['aria-required'],
  };
}
