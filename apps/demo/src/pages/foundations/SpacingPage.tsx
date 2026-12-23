import { Badge } from '@omega-os/ui';
import { ComponentPage } from '../ComponentPage.js';

const STEPS = [
  { n: 1, px: 4, use: 'icon to label, tight stacks' },
  { n: 2, px: 8, use: 'gap inside a control group' },
  { n: 3, px: 12, use: 'field padding, list rows' },
  { n: 4, px: 16, use: 'card padding, form gaps' },
  { n: 6, px: 24, use: 'between sections of a panel' },
  { n: 8, px: 32, use: 'page gutters, large blocks' },
];

function Ruler() {
  return (
    <div className="grid w-full gap-2">
      {STEPS.map((s) => (
        <div key={s.n} className="flex items-center gap-3 text-xs">
          <code className="w-12 shrink-0 font-mono text-ot-muted">ot-{s.n}</code>
          <span className="h-4 rounded-ot-sm bg-navy" style={{ width: `var(--ot-space-${s.n})` }} />
          <span className="text-ot-muted">
            {s.px}px · {s.use}
          </span>
        </div>
      ))}
    </div>
  );
}

export function SpacingPage() {
  return (
    <ComponentPage
      title="Spacing"
      desc="Six steps on a 4px grid. Pick the step by the relationship between two things, not by eye."
      badges={
        <>
          <Badge tone="navy">4 / 8 / 12 / 16 / 24 / 32</Badge>
          <Badge tone="grey">--ot-space-*</Badge>
        </>
      }
      importCode={`<div className="grid gap-ot-4 p-ot-4">
  <div className="flex items-center gap-ot-2">...</div>
</div>`}
      preview={<Ruler />}
      variants={[
        {
          id: 'utilities',
          title: 'Tailwind utilities',
          desc: 'The preset adds ot-1 to ot-8 to the spacing scale, so every spacing utility accepts them.',
          code: `<div className="p-ot-4 gap-ot-2 mt-ot-6">...</div>`,
          demo: (
            <div className="flex items-center gap-ot-2 rounded-ot-md border border-ot-border p-ot-4 text-sm text-ot-muted">
              <span className="h-6 w-6 rounded-ot-sm bg-navy" /> gap-ot-2 inside p-ot-4
            </div>
          ),
        },
        {
          id: 'css',
          title: 'CSS variables',
          desc: 'Use the variables directly in custom CSS or inline styles.',
          code: `.panel { padding: var(--ot-space-4); gap: var(--ot-space-2); }`,
          demo: <span className="text-sm text-ot-muted">Same values, no Tailwind needed.</span>,
        },
      ]}
      propsRows={STEPS.map((s) => ({
        name: `ot-${s.n}`,
        type: `${s.px}px`,
        defaultValue: '-',
        desc: `--ot-space-${s.n}. ${s.use[0].toUpperCase()}${s.use.slice(1)}.`,
      }))}
      propsNote="Tokens come from tokens.css and the Tailwind preset. Standard Tailwind steps still work."
      rules={[
        'Closer things get a smaller step. Unrelated groups get a larger one.',
        'Stay on the six steps. Do not invent 10px or 18px.',
        'Use gap on the parent instead of margins on each child.',
      ]}
      prev={{ to: '/foundations/colors', label: 'Colors' }}
      next={{ to: '/foundations/radius', label: 'Radius' }}
    />
  );
}
