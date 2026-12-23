import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Link2, Monitor, RotateCcw, Smartphone, Tablet } from 'lucide-react';
import { Badge, Button, CodeBlock, CopyButton, Input, Select, Switch } from '@omega-os/ui';
import { PLAYGROUND, readValues, snippet, writeValues, type Control, type Values } from './playground-defs.js';

const THEMES = [
  { id: 'page', label: 'Page' },
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
];
const WIDTHS = [
  { id: 'full', label: 'Full', icon: <Monitor size={14} />, max: undefined },
  { id: 'tablet', label: '768', icon: <Tablet size={14} />, max: 768 },
  { id: 'phone', label: '390', icon: <Smartphone size={14} />, max: 390 },
];

function Segmented({ label, options, value, onChange }: { label: string; options: { id: string; label: string; icon?: React.ReactNode }[]; value: string; onChange: (id: string) => void }) {
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-full border border-ot-border p-0.5 text-xs font-semibold">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 transition-colors ${
            value === o.id ? 'bg-navy text-white' : 'text-ot-muted hover:text-ot-text'
          }`}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Field({ c, values, set }: { c: Control; values: Values; set: (name: string, v: string | boolean | number) => void }) {
  const label = c.name;
  if (c.kind === 'select') {
    return (
      <Select label={label} value={String(values[c.name])} onChange={(e) => set(c.name, e.target.value)}>
        {c.options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </Select>
    );
  }
  if (c.kind === 'boolean') {
    return <Switch label={label} checked={values[c.name] === true} onChange={(on) => set(c.name, on)} />;
  }
  if (c.kind === 'number') {
    return (
      <Input
        label={label}
        type="number"
        min={c.min}
        max={c.max}
        value={String(values[c.name])}
        onChange={(e) => e.target.value !== '' && set(c.name, Number(e.target.value))}
      />
    );
  }
  return <Input label={label} value={String(values[c.name])} onChange={(e) => set(c.name, e.target.value)} />;
}

export function PlaygroundPage() {
  const [params, setParams] = useSearchParams();
  const def = PLAYGROUND.find((d) => d.id === params.get('c')) ?? PLAYGROUND[0];
  const values = useMemo(() => readValues(def, params), [def, params]);
  const theme = THEMES.some((t) => t.id === params.get('theme')) ? (params.get('theme') as string) : 'page';
  const width = WIDTHS.find((w) => w.id === params.get('w')) ?? WIDTHS[0];

  /** Rebuild the query from scratch so stale params from another component never linger. */
  const commit = (id: string, next: Values, view = { theme, w: width.id }) => {
    const q: Record<string, string> = { c: id, ...writeValues(PLAYGROUND.find((d) => d.id === id) ?? def, next) };
    if (view.theme !== 'page') q.theme = view.theme;
    if (view.w !== 'full') q.w = view.w;
    setParams(q, { replace: true });
  };
  const note = def.note?.(values);

  return (
    <div className="mx-auto w-full max-w-5xl">
      <header className="mb-5">
        <p className="text-xs font-bold uppercase tracking-wider text-navy-text">Playground</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight md:text-4xl">Try the props, copy the code</h1>
        <p className="mt-2 max-w-2xl text-sm text-ot-muted md:text-base">
          Pick a component, change its props, and the snippet updates. The link keeps your settings, so you can share exactly what you see.
        </p>
      </header>

      <div role="group" aria-label="Component" className="mb-4 flex flex-wrap gap-2">
        {PLAYGROUND.map((d) => (
          <button
            key={d.id}
            type="button"
            aria-pressed={d.id === def.id}
            onClick={() => commit(d.id, readValues(d, new URLSearchParams()))}
            className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors ${
              d.id === def.id ? 'border-navy bg-navy text-white' : 'border-ot-border text-ot-muted hover:border-navy hover:text-ot-text'
            }`}
          >
            {d.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
        <section aria-label="Props" className="grid content-start gap-3.5 rounded-ot-lg border border-ot-border bg-ot-surface p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Props</h2>
            <Badge tone="grey">{def.controls.length}</Badge>
          </div>
          {def.controls.map((c) => (
            <Field key={c.name} c={c} values={values} set={(name, v) => commit(def.id, { ...values, [name]: v })} />
          ))}
          <Button variant="secondary" size="sm" icon={<RotateCcw size={14} />} onClick={() => commit(def.id, readValues(def, new URLSearchParams()))}>
            Reset
          </Button>
        </section>

        <div className="grid min-w-0 content-start gap-4">
          <section aria-label="Preview" className="overflow-hidden rounded-ot-lg border border-ot-border bg-ot-surface">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ot-border px-3 py-2">
              <div className="flex flex-wrap items-center gap-2">
                <Segmented label="Theme" options={THEMES} value={theme} onChange={(t) => commit(def.id, values, { theme: t, w: width.id })} />
                <Segmented label="Width" options={WIDTHS} value={width.id} onChange={(w) => commit(def.id, values, { theme, w })} />
              </div>
              <div className="flex items-center gap-1 text-xs text-ot-muted">
                <Link2 size={14} aria-hidden="true" />
                <span>Share link</span>
                <CopyButton text={typeof window === 'undefined' ? '' : window.location.href} />
              </div>
            </div>
            <div
              className="min-h-[220px] bg-ot-bg p-4 [background-image:radial-gradient(var(--ot-border)_1px,transparent_1px)] [background-size:16px_16px]"
            >
              <div
                className={`${theme === 'page' ? '' : theme} mx-auto grid min-h-[180px] place-items-center rounded-ot-md bg-ot-bg p-6 text-ot-text transition-[max-width] duration-200`}
                style={{ maxWidth: width.max }}
                data-testid="stage"
              >
                {def.render(values)}
              </div>
            </div>
            {note ? <p className="border-t border-ot-border px-4 py-2 text-xs text-ot-muted">{note}</p> : null}
          </section>

          <CodeBlock language="tsx" code={snippet(def, values)} />
        </div>
      </div>
    </div>
  );
}
