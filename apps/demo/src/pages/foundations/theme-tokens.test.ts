import { describe, expect, it } from 'vitest';
import tokensCss from '../../../../../src/tokens.css?raw';
import preset from '../../../../../tailwind.preset.js?raw';
import { isColor, parseTokens } from './theme-tokens.js';

const groups = parseTokens(tokensCss);
const rows = groups.flatMap((g) => g.rows);
const byName = new Map(rows.map((r) => [r.name, r]));

describe('theme token reference', () => {
  it('reads every group and a realistic number of tokens', () => {
    expect(groups.map((g) => g.label)).toEqual(expect.arrayContaining(['Brand', 'Shadow', 'Motion', 'Layering']));
    expect(rows.length).toBeGreaterThan(50);
  });

  it('pairs light and dark values', () => {
    expect(byName.get('--ot-bg')).toMatchObject({ light: '#ffffff', dark: '#0b0d10' });
    expect(byName.get('--ot-shadow-md')?.dark).toBeNull();
  });

  it('knows which values are colors', () => {
    expect(isColor('#1e3a5f')).toBe(true);
    expect(isColor('rgb(11 13 16 / 0.06)')).toBe(true);
    expect(isColor('200ms')).toBe(false);
  });

  it('defines every variable the Tailwind preset refers to', () => {
    const used = [...preset.matchAll(/var\((--ot-[\w-]+)\)/g)].map((m) => m[1]);
    expect(used.length).toBeGreaterThan(10);
    const missing = [...new Set(used)].filter((name) => !byName.has(name));
    expect(missing).toEqual([]);
  });
});
