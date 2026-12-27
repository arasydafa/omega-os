import { useMemo, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Badge, Button, CodeBlock, Input, Tag } from '@omega-os/ui';
import { ArrowRight, Check } from 'lucide-react';
import tokensCss from '../../../../../src/tokens.css?raw';
import { isColor, parseTokens } from './theme-tokens.js';

interface Preset {
  id: string;
  label: string;
  /** Theme to start from, so every variable the preset does not touch is consistent. */
  base: 'light' | 'dark' | null;
  vars: Record<string, string>;
}

const PRESETS: Preset[] = [
  { id: 'default', label: 'Default', base: null, vars: {} },
  {
    id: 'sand',
    label: 'Sand',
    base: 'light',
    vars: {
      '--ot-bg': '#fbf7f0',
      '--ot-surface': '#f4eee3',
      '--ot-surface-2': '#ece4d5',
      '--ot-border': '#ded3bf',
      '--ot-text': '#2a2118',
      '--ot-muted': '#5c4f3c',
    },
  },
  {
    id: 'midnight',
    label: 'Midnight',
    base: 'dark',
    vars: {
      '--ot-bg': '#0a1020',
      '--ot-surface': '#111a30',
      '--ot-surface-2': '#18233f',
      '--ot-border': '#223054',
      '--ot-text': '#eaf0ff',
      '--ot-muted': '#93a4cc',
      '--ot-navy-bg': '#1b2b52',
      '--ot-navy-text': '#cfdcff',
    },
  },
];

const cssFor = (p: Preset) =>
  `/* <section class="${p.base} theme-${p.id}"> starts from the ${p.base} theme */\n.theme-${p.id} {\n${Object.entries(p.vars)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join('\n')}\n}`;

function Level({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[2rem_1fr] gap-3 rounded-ot-md border border-ot-border bg-ot-bg p-4">
      <span className="grid h-8 w-8 place-items-center rounded-full bg-navy text-sm font-extrabold text-white">{n}</span>
      <div className="min-w-0">
        <p className="text-sm font-bold">{title}</p>
        <div className="mt-1 text-[13px] text-ot-muted">{children}</div>
      </div>
    </div>
  );
}

function Section({ id, title, sub, children }: { id: string; title: string; sub: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mt-4 rounded-ot-lg border border-ot-border bg-ot-surface p-5 md:p-6">
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="mb-4 mt-1 text-sm text-ot-muted">{sub}</p>
      <div className="grid gap-3">{children}</div>
    </section>
  );
}

function ScopedDemo() {
  const [id, setId] = useState('sand');
  const preset = PRESETS.find((p) => p.id === id) ?? PRESETS[0];
  return (
    <>
      <div role="group" aria-label="Scoped theme" className="inline-flex w-fit rounded-full border border-ot-border p-0.5 text-xs font-semibold">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={p.id === id}
            onClick={() => setId(p.id)}
            className={`rounded-full px-3 py-1.5 transition-colors ${p.id === id ? 'bg-navy text-white' : 'text-ot-muted hover:text-ot-text'}`}
          >
            {p.label}
          </button>
        ))}
      </div>
      <div
        data-testid="scoped-theme"
        style={preset.vars as CSSProperties}
        className={`${preset.base ?? ''} grid gap-3 rounded-ot-lg border border-ot-border bg-ot-bg p-4 text-ot-text`}
      >
        <div className="rounded-ot-md border border-ot-border bg-ot-surface p-3 text-sm">
          A surface in the <strong>{preset.label}</strong> theme. Only a few variables changed, no component was edited.
        </div>
        <Alert tone="info" title="Status colors follow too.">
          Info, success, warning and danger come from variables as well.
        </Alert>
        <div className="grid gap-2 sm:grid-cols-2">
          <Input label="Email" placeholder="you@example.com" />
          <div className="flex flex-wrap items-end gap-2">
            <Button icon={<Check size={16} />}>Save</Button>
            <Badge tone="navy">Navy</Badge>
            <Tag>tag</Tag>
          </div>
        </div>
      </div>
      <CodeBlock language="css" code={preset.id === 'default' ? '/* nothing to override */' : cssFor(preset)} />
      <p className="text-[13px] text-ot-muted">
        Start from <code className="font-mono text-ot-text">light</code> or <code className="font-mono text-ot-text">dark</code>, then
        override only what you want to change. The brand navy of the Button did not change: that one lives in the Tailwind preset, see
        step 2 below.
      </p>
    </>
  );
}

export function ThemeCustomizationPage() {
  const groups = useMemo(() => parseTokens(tokensCss), []);
  return (
    <div className="mx-auto w-full max-w-4xl">
      <header className="mb-5">
        <p className="text-xs font-bold uppercase tracking-wider text-navy-text">Foundations</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight md:text-4xl">Theme customization</h1>
        <p className="mt-2 max-w-2xl text-sm text-ot-muted md:text-base">
          Adapt OmegaOS to a product without editing components. Most of it is CSS variables. Two things, the brand color and the
          corner radius, come from the Tailwind preset instead.
        </p>
      </header>

      <Section id="levels" title="Pick the right level" sub="Go from the cheapest to the most specific. Stop as soon as it does the job.">
        <Level n={1} title="CSS variables">
          Surfaces, text, borders, status colors, tints, shadows, spacing, timing and layers. No build step. Works for the whole app or
          one section.
        </Level>
        <Level n={2} title="Tailwind config">
          The brand navy and maroon, and the radius scale. Override them in <code className="font-mono text-ot-text">theme.extend</code>.
        </Level>
        <Level n={3} title="Props and className">
          A one-off tweak on a single instance. Use sparingly, or it stops being a system.
        </Level>
      </Section>

      <Section id="variables" title="1. Retheme with variables" sub="Try it. The preview below is scoped, the rest of this page does not change.">
        <ScopedDemo />
        <CodeBlock
          language="css"
          code={`/* Whole app: put it after the tokens import. */
@import '@omega-os/ui/tokens.css';

:root {
  --ot-bg: #fbf7f0;
  --ot-surface: #f4eee3;
}
/* Keep dark mode coherent too. */
.dark {
  --ot-bg: #14110d;
  --ot-surface: #1d1913;
}`}
        />
      </Section>

      <Section id="brand" title="2. Change the brand color or radius" sub="These two are fixed values in the Tailwind preset, so a CSS variable alone will not move them.">
        <CodeBlock
          language="js"
          code={`// tailwind.config.js
module.exports = {
  presets: [require('@omega-os/ui/tailwind.preset.js')],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: '#0f766e', 600: '#115e59' }, // main + hover
      },
      borderRadius: { 'ot-md': '8px' }, // buttons, alerts, fields
    },
  },
};`}
        />
        <p className="text-[13px] text-ot-muted">
          Components only use <code className="font-mono text-ot-text">navy</code> and <code className="font-mono text-ot-text">navy-600</code>,
          so those two shades are enough. Then set the tinted backgrounds in CSS so selected items and badges match, in both themes:
        </p>
        <CodeBlock
          language="css"
          code={`:root { --ot-navy-bg: #e6f4f2; --ot-navy-text: #0f5f58; }
.dark { --ot-navy-bg: #12302d; --ot-navy-text: #b7e4df; }`}
        />
        <Alert tone="warning" title="Danger stays maroon.">
          The design rule is that maroon means destructive. If you change the brand color, keep it distinct from your danger color.
        </Alert>
      </Section>

      <Section id="validate" title="3. Check your theme" sub="Before you ship a custom theme.">
        <ul className="grid list-disc gap-1.5 ps-5 text-sm text-ot-muted">
          <li>Body text contrast is 4.5:1 or better on every surface, in light and dark.</li>
          <li>Status colors are still told apart without color alone, because each carries an icon or text.</li>
          <li>
            Look at it in the{' '}
            <Link to="/playground" className="font-semibold text-navy-text underline-offset-2 hover:underline">
              Playground
            </Link>{' '}
            with the theme forced to light and to dark.
          </li>
        </ul>
      </Section>

      <Section id="reference" title="Token reference" sub="Every variable in tokens.css, read from the file itself. Dark shows only where it differs.">
        {groups.map((g) => (
          <div key={g.label} className="overflow-hidden rounded-ot-md border border-ot-border bg-ot-bg">
            <p className="border-b border-ot-border bg-ot-surface-2 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-ot-muted">
              {g.label}
            </p>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] text-start text-[13px]">
                <thead className="sr-only">
                  <tr>
                    <th>Variable</th>
                    <th>Light</th>
                    <th>Dark</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ot-border">
                  {g.rows.map((r) => (
                    <tr key={r.name}>
                      <td className="px-3 py-2 font-mono text-[12px] font-semibold">{r.name}</td>
                      <td className="px-3 py-2">
                        <Value v={r.light} />
                      </td>
                      <td className="px-3 py-2">{r.dark ? <Value v={r.dark} /> : <span className="text-ot-muted">same</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </Section>

      <div className="mt-4 flex justify-end">
        <Link to="/foundations/accessibility">
          <Button variant="secondary" icon={<ArrowRight size={16} />}>
            Accessibility
          </Button>
        </Link>
      </div>
    </div>
  );
}

function Value({ v }: { v: string }) {
  return (
    <span className="inline-flex items-center gap-2 font-mono text-[12px] text-ot-muted">
      {isColor(v) ? <span aria-hidden="true" className="h-4 w-4 shrink-0 rounded border border-ot-border" style={{ background: v }} /> : null}
      <span className="break-all">{v}</span>
    </span>
  );
}
