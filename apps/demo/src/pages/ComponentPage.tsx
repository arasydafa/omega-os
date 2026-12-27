import { useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, CircleCheck, Copy, OctagonX } from 'lucide-react';
import { Breadcrumbs, Button, CodeBlock, Table } from '@omega-os/ui';
import { scrollToId, useScrollSpy } from '../docs.js';

export interface PropRow {
  name: string;
  type: string;
  defaultValue: string;
  desc: string;
}

export interface VariantDef {
  id: string;
  title: string;
  desc?: string;
  code: string;
  demo: ReactNode;
}

export interface DoDont {
  doTitle: string;
  doBody: string;
  dontTitle: string;
  dontBody: string;
}

export interface ComponentPageProps {
  title: string;
  desc: string;
  badges?: ReactNode;
  importCode: string;
  preview: ReactNode;
  previewNote?: string;
  variants: VariantDef[];
  propsRows: PropRow[];
  propsNote?: string;
  doDont?: DoDont;
  a11y?: string[];
  rules: string[];
  prev?: { to: string; label: string };
  next?: { to: string; label: string };
}

const PAGE_SECTIONS = [
  { id: 'preview', label: 'Preview' },
  { id: 'usage', label: 'Usage' },
  { id: 'variants', label: 'Variants' },
  { id: 'guidelines', label: 'Guidelines', optional: true },
  { id: 'api', label: 'API' },
  { id: 'access', label: 'Accessibility', optional: true },
  { id: 'rules', label: 'Rules' },
];

const cell = (v: string) => v.replace(/\|/g, '\\|').replace(/\n/g, ' ');

/** Plain markdown of the page (no demos), for pasting into an AI assistant or an issue. */
export function pageToMarkdown(p: ComponentPageProps): string {
  const out: string[] = [`# ${p.title}`, '', p.desc, '', '## Import', '', '```tsx', p.importCode.trim(), '```'];
  if (p.variants.length) {
    out.push('', '## Variants');
    for (const v of p.variants) {
      out.push('', `### ${v.title}`);
      if (v.desc) out.push('', v.desc);
      out.push('', '```tsx', v.code.trim(), '```');
    }
  }
  out.push('', '## API', '', '| Prop | Type | Default | Description |', '| --- | --- | --- | --- |');
  for (const r of p.propsRows) out.push(`| \`${cell(r.name)}\` | \`${cell(r.type)}\` | \`${cell(r.defaultValue)}\` | ${cell(r.desc)} |`);
  if (p.propsNote) out.push('', p.propsNote);
  if (p.doDont) {
    out.push('', '## Guidelines', '', `- Do: ${p.doDont.doTitle} ${p.doDont.doBody}`, `- Avoid: ${p.doDont.dontTitle} ${p.doDont.dontBody}`);
  }
  if (p.a11y?.length) out.push('', '## Accessibility', '', ...p.a11y.map((n) => `- ${n}`));
  out.push('', '## Rules', '', ...p.rules.map((r) => `- ${r}`), '');
  return out.join('\n');
}

function CopyForAi({ markdown }: { markdown: string }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard?.writeText(markdown);
    } catch {
      // clipboard unavailable: still confirm so the button never dead-ends
    }
    setDone(true);
    setTimeout(() => setDone(false), 1800);
  };
  return (
    <button
      type="button"
      onClick={copy}
      title="Copy this page as markdown, ready to paste into an AI assistant"
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-ot-border px-3 py-1.5 text-xs font-semibold text-ot-muted transition-colors hover:border-navy hover:text-ot-text"
    >
      {done ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
      <span aria-live="polite">{done ? 'Copied' : 'Copy for AI'}</span>
    </button>
  );
}

function VariantCard({ v }: { v: VariantDef }) {
  const [view, setView] = useState<'preview' | 'code'>('preview');
  return (
    <div id={`variant-${v.id}`} className="grid gap-2.5 rounded-ot-md border border-ot-border bg-ot-bg p-4">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-bold">{v.title}</p>
        <div role="group" aria-label={`${v.title} view`} className="inline-flex shrink-0 rounded-full border border-ot-border p-0.5 text-xs font-semibold">
          {(['preview', 'code'] as const).map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={view === k}
              onClick={() => setView(k)}
              className={`rounded-full px-2.5 py-1 capitalize transition-colors ${
                view === k ? 'bg-navy text-white' : 'text-ot-muted hover:text-ot-text'
              }`}
            >
              {k}
            </button>
          ))}
        </div>
      </div>
      {v.desc ? <p className="text-sm text-ot-muted">{v.desc}</p> : null}
      {/* Both stay mounted so a stateful demo keeps its state when you flip to the code and back. */}
      <div className={`flex-wrap items-center gap-2.5 ${view === 'preview' ? 'flex' : 'hidden'}`}>{v.demo}</div>
      <div className={view === 'code' ? '' : 'hidden'}>
        <CodeBlock language="tsx" code={v.code} />
      </div>
    </div>
  );
}

function SectionRail({ items }: { items: { id: string; label: string }[] }) {
  const active = useScrollSpy(items.map((s) => `doc-${s.id}`));
  return (
    <aside aria-label="On this page" className="absolute inset-y-0 start-full ms-8 hidden w-40 2xl:block">
      <div className="sticky top-28">
        <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-ot-muted">On this page</p>
        <ul className="grid gap-0.5 border-s border-ot-border text-[13px]">
          {items.map((s) => {
            const on = active === `doc-${s.id}`;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => scrollToId(`doc-${s.id}`)}
                  aria-current={on ? 'location' : undefined}
                  className={`-ms-px w-full border-s-2 py-1 ps-3 text-start transition-colors ${
                    on ? 'border-navy font-semibold text-navy-text' : 'border-transparent text-ot-muted hover:text-ot-text'
                  }`}
                >
                  {s.label}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}

export function ComponentPage(props: ComponentPageProps) {
  const {
    title,
    desc,
    badges,
    importCode,
    preview,
    previewNote,
    variants,
    propsRows,
    propsNote,
    doDont,
    a11y,
    rules,
    prev,
    next,
  } = props;
  const navigate = useNavigate();
  const pills = PAGE_SECTIONS.filter((s) => !s.optional || (s.id === 'guidelines' && doDont) || (s.id === 'access' && a11y?.length));
  return (
    <div className="relative mx-auto w-full max-w-4xl">
      <SectionRail items={pills} />
      <Breadcrumbs
        items={[
          { label: 'Home', onClick: () => navigate('/') },
          { label: 'Components', onClick: () => navigate('/components') },
          { label: title },
        ]}
      />
      <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
        <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
        <CopyForAi markdown={pageToMarkdown(props)} />
      </div>
      <p className="mt-1.5 max-w-2xl text-[15px] text-ot-muted">{desc}</p>
      {badges ? <div className="mt-3 flex flex-wrap gap-2">{badges}</div> : null}

      <div className="mt-4 flex gap-2 overflow-x-auto pb-1 2xl:hidden">
        {pills.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => scrollToId(`doc-${s.id}`)}
            className="shrink-0 rounded-full border border-ot-border px-3 py-1.5 text-xs font-semibold text-ot-muted transition-colors hover:text-ot-text"
          >
            {s.label}
          </button>
        ))}
      </div>

      <section id="doc-preview" className="mt-4 scroll-mt-36 rounded-ot-lg border border-ot-border bg-ot-surface p-5">
        <h2 className="mb-1 text-lg font-bold">Preview</h2>
        <p className="mb-4 text-sm text-ot-muted">Live interactive demo. {previewNote ?? 'Try it. This is the same component shipped by the library.'}</p>
        {preview}
      </section>

      <section id="doc-usage" className="mt-4 scroll-mt-36 rounded-ot-lg border border-ot-border bg-ot-surface p-5">
        <h2 className="mb-1 text-lg font-bold">Usage</h2>
        <p className="mb-4 text-sm text-ot-muted">Import from the package root. Icons come from lucide-react, never emoji.</p>
        <CodeBlock language="tsx" code={importCode} />
      </section>

      <section id="doc-variants" className="mt-4 scroll-mt-36 rounded-ot-lg border border-ot-border bg-ot-surface p-5">
        <h2 className="mb-1 text-lg font-bold">Variants</h2>
        <p className="mb-4 text-sm text-ot-muted">Each variant with its snippet. Copy and adapt it.</p>
        <div className="grid gap-4">
          {variants.map((v) => (
            <VariantCard key={v.id} v={v} />
          ))}
        </div>
      </section>

      <section id="doc-api" className="mt-4 scroll-mt-36 rounded-ot-lg border border-ot-border bg-ot-surface p-5">
        <h2 className="mb-1 text-lg font-bold">API</h2>
        <p className="mb-4 text-sm text-ot-muted">
          Props accepted by the component. {propsNote ?? 'Native element attributes pass through where the underlying element supports them.'}
        </p>
        <Table<PropRow>
          columns={[
            { key: 'name', header: 'Prop', render: (r) => <code className="rounded-ot-sm bg-ot-surface-2 px-1.5 py-0.5 font-mono text-[13px]">{r.name}</code> },
            { key: 'type', header: 'Type', render: (r) => <code className="font-mono text-[13px] text-ot-muted">{r.type}</code> },
            { key: 'default', header: 'Default', render: (r) => <code className="font-mono text-[13px] text-ot-muted">{r.defaultValue}</code> },
            { key: 'desc', header: 'Description', render: (r) => <span className="text-sm">{r.desc}</span> },
          ]}
          rows={propsRows}
          keyOf={(r) => r.name}
        />
      </section>

      {doDont ? (
        <section id="doc-guidelines" className="mt-4 scroll-mt-36 rounded-ot-lg border border-ot-border bg-ot-surface p-5">
          <h2 className="mb-1 text-lg font-bold">Guidelines</h2>
          <p className="mb-4 text-sm text-ot-muted">One correct pattern and one to avoid.</p>
          <div className="grid gap-2.5 md:grid-cols-2">
            <div className="grid content-start gap-1.5 rounded-ot-md border border-success bg-success-bg p-4">
              <p className="flex items-center gap-2 text-sm font-bold text-success">
                <CircleCheck size={15} /> Do. {doDont.doTitle}
              </p>
              <p className="text-sm text-ot-text">{doDont.doBody}</p>
            </div>
            <div className="grid content-start gap-1.5 rounded-ot-md border border-danger bg-danger-bg p-4">
              <p className="flex items-center gap-2 text-sm font-bold text-danger">
                <OctagonX size={15} /> Avoid. {doDont.dontTitle}
              </p>
              <p className="text-sm text-ot-text">{doDont.dontBody}</p>
            </div>
          </div>
        </section>
      ) : null}

      {a11y?.length ? (
        <section id="doc-access" className="mt-4 scroll-mt-36 rounded-ot-lg border border-ot-border bg-ot-surface p-5">
          <h2 className="mb-1 text-lg font-bold">Accessibility</h2>
          <p className="mb-4 text-sm text-ot-muted">Keyboard and screen-reader behavior.</p>
          <ul className="grid list-disc gap-1.5 ps-5 text-sm text-ot-muted">
            {a11y.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <section id="doc-rules" className="mt-4 scroll-mt-36 rounded-ot-lg border border-ot-border bg-ot-surface p-5">
        <h2 className="mb-1 text-lg font-bold">Rules</h2>
        <p className="mb-4 text-sm text-ot-muted">Design-system constraints every usage must follow.</p>
        <ul className="grid list-disc gap-1.5 ps-5 text-sm text-ot-muted">
          {rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </section>

      <div className="mt-4 flex flex-wrap justify-between gap-2.5">
        {prev ? (
          <Link to={prev.to}>
            <Button variant="secondary" icon={<ArrowLeft size={16} />}>
              {prev.label}
            </Button>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link to={next.to}>
            <Button variant="secondary" icon={<ArrowRight size={16} />}>
              {next.label}
            </Button>
          </Link>
        ) : (
          <span />
        )}
      </div>
    </div>
  );
}
