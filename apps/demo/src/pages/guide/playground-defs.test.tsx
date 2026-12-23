import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import * as lib from '@omega-os/ui';
import { PLAYGROUND, defaults, jsxAttr, jsxText, readValues, snippet, writeValues } from './playground-defs.js';

const params = (o: Record<string, string>) => new URLSearchParams(o);

describe('playground definitions', () => {
  it.each(PLAYGROUND.map((d) => [d.id, d] as const))('%s: renders and produces a snippet with real exports', (_id, def) => {
    const v = defaults(def);
    expect(() => render(<>{def.render(v)}</>)).not.toThrow();
    for (const name of def.imports) expect(lib, `${name} is exported`).toHaveProperty(name);
    const code = snippet(def, v);
    expect(code.startsWith(`import { ${def.imports.join(', ')} } from '@omega-os/ui';`)).toBe(true);
    expect(code).toContain(`<${def.imports[0]}`);
  });

  it('default Button snippet is minimal', () => {
    const button = PLAYGROUND[0];
    expect(button.code(defaults(button))).toBe('<Button>Save changes</Button>');
  });

  it('only writes non-default values to the URL and round-trips them', () => {
    for (const def of PLAYGROUND) {
      expect(writeValues(def, defaults(def))).toEqual({});
    }
    const button = PLAYGROUND[0];
    const changed = { ...defaults(button), variant: 'danger', size: 'lg', loading: true, label: 'Delete' };
    const url = writeValues(button, changed);
    expect(url).toEqual({ variant: 'danger', size: 'lg', loading: '1', label: 'Delete' });
    expect(readValues(button, params(url))).toEqual(changed);
  });

  it('ignores invalid or hostile URL values', () => {
    const button = PLAYGROUND[0];
    const v = readValues(button, params({ variant: 'nope', size: '<script>', loading: 'yes', label: 'x'.repeat(500) }));
    expect(v.variant).toBe('primary');
    expect(v.size).toBe('md');
    expect(v.loading).toBe(false);
    expect(String(v.label)).toHaveLength(120);
    const progress = PLAYGROUND.find((d) => d.id === 'progress')!;
    expect(readValues(progress, params({ value: '9999' })).value).toBe(100);
    expect(readValues(progress, params({ value: '-5' })).value).toBe(0);
    expect(readValues(progress, params({ value: 'abc' })).value).toBe(60);
  });

  it('keeps snippets valid JSX when text has quotes or braces', () => {
    expect(jsxText('Save')).toBe('Save');
    expect(jsxText('a {b} <c>')).toBe('{"a {b} <c>"}');
    expect(jsxAttr('title', 'Hi')).toBe('title="Hi"');
    expect(jsxAttr('title', 'say "hi"')).toBe('title={"say \\"hi\\""}');
    const alert = PLAYGROUND.find((d) => d.id === 'alert')!;
    const code = alert.code({ ...defaults(alert), title: 'He said "stop"', body: 'use {props}' });
    expect(code).toContain('title={"He said \\"stop\\""}');
    expect(code).toContain('{"use {props}"}');
  });
});
