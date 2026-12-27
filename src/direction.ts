/**
 * True when `el` renders right-to-left, read from the nearest `dir` attribute
 * (or the document's). Call it inside an event handler, not while rendering, so
 * server rendering needs no special case and no provider is required.
 */
export function isRtl(el: Element | null): boolean {
  const own = el?.closest('[dir]')?.getAttribute('dir');
  if (own) return own.toLowerCase() === 'rtl';
  return typeof document !== 'undefined' && document.documentElement.getAttribute('dir')?.toLowerCase() === 'rtl';
}
