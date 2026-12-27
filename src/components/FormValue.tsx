import type { ReactNode } from 'react';

/**
 * Hidden inputs that carry a custom control's value into a plain `<form>`.
 * Nothing is rendered without a `name`. An empty value submits nothing, like an unchecked checkbox.
 */
export function FormValue({ name, value }: { name?: string; value: string | readonly string[] | null | undefined }): ReactNode {
  if (!name || value === null || value === undefined) return null;
  const list = typeof value === 'string' ? [value] : value;
  return (
    <>
      {list
        .filter((v) => v !== '')
        .map((v, i) => (
          <input key={i} type="hidden" name={name} value={v} />
        ))}
    </>
  );
}
