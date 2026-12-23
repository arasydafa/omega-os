import { describe, expect, it } from 'vitest';
import css from './tokens.css?raw';

/** Body of the first rule whose selector list matches. */
function rule(selector: RegExp): string {
  const m = selector.exec(css);
  if (!m) throw new Error(`selector not found: ${selector}`);
  const start = css.indexOf('{', m.index) + 1;
  return css.slice(start, css.indexOf('}', start));
}

describe('tokens.css themes', () => {
  it('light is the :root default and can be forced with .light', () => {
    expect(css).toMatch(/:root,\s*\.light\s*\{/);
  });

  it('.dark overrides every surface and text token that light defines', () => {
    const light = rule(/:root,\s*\.light\s*\{/);
    const dark = rule(/^\.dark\s*\{/m);
    for (const name of ['--ot-bg', '--ot-surface', '--ot-surface-2', '--ot-border', '--ot-text', '--ot-muted', '--ot-navy-bg', '--ot-navy-text']) {
      expect(light, `light defines ${name}`).toContain(`${name}:`);
      expect(dark, `dark overrides ${name}`).toContain(`${name}:`);
    }
  });

  it('does not tune shadows per theme (docs say they are shared)', () => {
    expect(rule(/^\.dark\s*\{/m)).not.toContain('--ot-shadow');
  });
});
