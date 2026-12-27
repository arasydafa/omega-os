import { describe, expect, it } from 'vitest';
import css from './tokens.css?raw';

// Guards the colour tokens: every text/background pair the components use must
// stay at WCAG AA (4.5:1) in both themes.
const darkAt = css.indexOf('.dark {');
const vars = (block: string) =>
  Object.fromEntries([...block.matchAll(/--ot-([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})/g)].map((m) => [m[1], m[2]]));
const light = vars(css.slice(css.indexOf(':root'), darkAt));
const dark = { ...light, ...vars(css.slice(darkAt)) };

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

const PAIRS: [string, string][] = [
  ['text', 'bg'],
  ['text', 'surface'],
  ['muted', 'bg'],
  ['muted', 'surface'],
  ['muted', 'surface-2'],
  ['navy-text', 'bg'],
  ['navy-text', 'navy-bg'],
  ['danger', 'bg'],
  ['danger', 'danger-bg'],
  ['success', 'bg'],
  ['success', 'success-bg'],
  ['warning', 'bg'],
  ['warning', 'warning-bg'],
];

describe.each([
  ['light', light],
  ['dark', dark],
] as const)('%s theme contrast', (_name, tokens) => {
  it.each(PAIRS)('%s on %s is at least 4.5:1', (fg, bg) => {
    expect(tokens[fg], `missing token ${fg}`).toBeDefined();
    expect(tokens[bg], `missing token ${bg}`).toBeDefined();
    expect(ratio(tokens[fg], tokens[bg])).toBeGreaterThanOrEqual(4.5);
  });

  it('keeps white button text readable on navy and maroon', () => {
    expect(ratio('#ffffff', tokens.navy)).toBeGreaterThanOrEqual(4.5);
    expect(ratio('#ffffff', tokens.maroon)).toBeGreaterThanOrEqual(4.5);
  });
});
