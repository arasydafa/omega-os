import type { ReactNode } from 'react';
import { Plus } from 'lucide-react';
import { Alert, Avatar, Badge, Button, Input, Progress, Spinner, Tag } from '@omega-os/ui';

export type Value = string | boolean | number;
export type Values = Record<string, Value>;

export type Control =
  | { name: string; kind: 'select'; options: string[]; def: string }
  | { name: string; kind: 'boolean'; def: boolean }
  | { name: string; kind: 'text'; def: string }
  | { name: string; kind: 'number'; def: number; min: number; max: number };

export interface PlaygroundDef {
  id: string;
  label: string;
  controls: Control[];
  /** Plain-language note shown under the stage when it helps. */
  note?: (v: Values) => string | null;
  render: (v: Values) => ReactNode;
  /** Import names from the library, in the order they appear in the snippet. */
  imports: string[];
  /** Extra import line, for example a lucide icon. */
  extraImport?: (v: Values) => string | null;
  code: (v: Values) => string;
}

const ICON = <Plus size={16} />;

/** ` name="x"` for each string/number/boolean that differs from its default, skipping `skip`. */
function attrs(def: PlaygroundDef, v: Values, skip: string[] = []): string {
  return def.controls
    .filter((c) => !skip.includes(c.name) && v[c.name] !== c.def)
    .map((c) => {
      const val = v[c.name];
      if (typeof val === 'boolean') return val ? ` ${c.name}` : ` ${c.name}={false}`;
      if (typeof val === 'number') return ` ${c.name}={${val}}`;
      return ` ${jsxAttr(c.name, String(val))}`;
    })
    .join('');
}

/** JSX children: plain when safe, otherwise a string expression so `{`, `<` or quotes cannot break the snippet. */
export function jsxText(text: string): string {
  return /[{}<>]/.test(text) ? `{${JSON.stringify(text)}}` : text;
}

/** JSX attribute: `name="value"` when safe, otherwise `name={"value"}`. */
export function jsxAttr(name: string, text: string): string {
  return /["{}<>\\]/.test(text) ? `${name}={${JSON.stringify(text)}}` : `${name}="${text}"`;
}

const s = (v: Values, k: string) => String(v[k]);
const b = (v: Values, k: string) => v[k] === true;
const n = (v: Values, k: string) => Number(v[k]);

const BUTTON_VARIANTS = ['primary', 'secondary', 'solid', 'danger', 'ghost', 'inverse', 'inverse-outline'];
const BADGE_TONES = ['navy', 'grey', 'info', 'warning', 'success', 'danger'];

const button: PlaygroundDef = {
  id: 'button',
  label: 'Button',
  controls: [
    { name: 'variant', kind: 'select', options: BUTTON_VARIANTS, def: 'primary' },
    { name: 'size', kind: 'select', options: ['sm', 'md', 'lg'], def: 'md' },
    { name: 'label', kind: 'text', def: 'Save changes' },
    { name: 'icon', kind: 'boolean', def: false },
    { name: 'loading', kind: 'boolean', def: false },
    { name: 'disabled', kind: 'boolean', def: false },
  ],
  note: (v) => (s(v, 'variant').startsWith('inverse') ? 'Inverse variants are for navy or dark fills, so the stage adds a navy backdrop.' : null),
  render: (v) => {
    const el = (
      <Button
        variant={s(v, 'variant') as 'primary'}
        size={s(v, 'size') as 'md'}
        loading={b(v, 'loading')}
        disabled={b(v, 'disabled')}
        icon={b(v, 'icon') ? ICON : undefined}
      >
        {s(v, 'label')}
      </Button>
    );
    return s(v, 'variant').startsWith('inverse') ? <div className="rounded-ot-md bg-navy p-5">{el}</div> : el;
  },
  imports: ['Button'],
  extraImport: (v) => (b(v, 'icon') ? "import { Plus } from 'lucide-react';" : null),
  code(v) {
    const a = attrs(button, v, ['label', 'icon']) + (b(v, 'icon') ? ' icon={<Plus size={16} />}' : '');
    return `<Button${a}>${jsxText(s(v, 'label'))}</Button>`;
  },
};

const badge: PlaygroundDef = {
  id: 'badge',
  label: 'Badge',
  controls: [
    { name: 'tone', kind: 'select', options: BADGE_TONES, def: 'navy' },
    { name: 'label', kind: 'text', def: 'Active' },
    { name: 'icon', kind: 'boolean', def: false },
  ],
  render: (v) => (
    <Badge tone={s(v, 'tone') as 'navy'} icon={b(v, 'icon') ? <Plus size={12} /> : undefined}>
      {s(v, 'label')}
    </Badge>
  ),
  imports: ['Badge'],
  extraImport: (v) => (b(v, 'icon') ? "import { Plus } from 'lucide-react';" : null),
  code(v) {
    const a = attrs(badge, v, ['label', 'icon']) + (b(v, 'icon') ? ' icon={<Plus size={12} />}' : '');
    return `<Badge${a}>${jsxText(s(v, 'label'))}</Badge>`;
  },
};

const alert: PlaygroundDef = {
  id: 'alert',
  label: 'Alert',
  controls: [
    { name: 'tone', kind: 'select', options: ['info', 'warning', 'success', 'danger'], def: 'info' },
    { name: 'title', kind: 'text', def: 'Heads up.' },
    { name: 'body', kind: 'text', def: 'Your trial ends in 3 days.' },
    { name: 'closable', kind: 'boolean', def: false },
  ],
  render: (v) => (
    <Alert tone={s(v, 'tone') as 'info'} title={s(v, 'title') || undefined} onClose={b(v, 'closable') ? () => undefined : undefined}>
      {s(v, 'body')}
    </Alert>
  ),
  imports: ['Alert'],
  code(v) {
    const t = s(v, 'title');
    return `<Alert tone="${s(v, 'tone')}"${t ? ` ${jsxAttr('title', t)}` : ''}${b(v, 'closable') ? ' onClose={() => {}}' : ''}>\n  ${jsxText(s(v, 'body'))}\n</Alert>`;
  },
};

const input: PlaygroundDef = {
  id: 'input',
  label: 'Input',
  controls: [
    { name: 'label', kind: 'text', def: 'Email' },
    { name: 'placeholder', kind: 'text', def: 'you@example.com' },
    { name: 'helper', kind: 'text', def: '' },
    { name: 'error', kind: 'text', def: '' },
    { name: 'disabled', kind: 'boolean', def: false },
  ],
  note: (v) => (s(v, 'error') && s(v, 'helper') ? 'The helper is hidden while an error is set.' : null),
  render: (v) => (
    <div className="w-full max-w-sm">
      <Input
        label={s(v, 'label') || undefined}
        placeholder={s(v, 'placeholder')}
        helper={s(v, 'helper') || undefined}
        error={s(v, 'error') || undefined}
        disabled={b(v, 'disabled')}
      />
    </div>
  ),
  imports: ['Input'],
  code: (v) => `<Input${attrs(input, v)} />`,
};

const progress: PlaygroundDef = {
  id: 'progress',
  label: 'Progress',
  controls: [
    { name: 'value', kind: 'number', def: 60, min: 0, max: 100 },
    { name: 'tone', kind: 'select', options: ['navy', 'info', 'success', 'warning', 'danger'], def: 'navy' },
    { name: 'label', kind: 'text', def: 'Uploading' },
    { name: 'indeterminate', kind: 'boolean', def: false },
  ],
  render: (v) => (
    <div className="w-full max-w-sm">
      <Progress
        value={n(v, 'value')}
        tone={s(v, 'tone') as 'navy'}
        label={s(v, 'label') || undefined}
        indeterminate={b(v, 'indeterminate')}
      />
    </div>
  ),
  imports: ['Progress'],
  code: (v) => `<Progress value={${n(v, 'value')}}${attrs(progress, v, ['value'])} />`,
};

const avatar: PlaygroundDef = {
  id: 'avatar',
  label: 'Avatar',
  controls: [
    { name: 'name', kind: 'text', def: 'Arasy Dafa' },
    { name: 'size', kind: 'select', options: ['sm', 'md', 'lg'], def: 'md' },
  ],
  render: (v) => <Avatar name={s(v, 'name') || 'Unknown'} size={s(v, 'size') as 'md'} />,
  imports: ['Avatar'],
  code: (v) => `<Avatar ${jsxAttr('name', s(v, 'name'))}${attrs(avatar, v, ['name'])} />`,
};

const tag: PlaygroundDef = {
  id: 'tag',
  label: 'Tag',
  controls: [
    { name: 'tone', kind: 'select', options: BADGE_TONES, def: 'navy' },
    { name: 'label', kind: 'text', def: 'design-system' },
    { name: 'removable', kind: 'boolean', def: true },
    { name: 'icon', kind: 'boolean', def: false },
  ],
  render: (v) => (
    <Tag
      tone={s(v, 'tone') as 'navy'}
      icon={b(v, 'icon') ? <Plus size={12} /> : undefined}
      onRemove={b(v, 'removable') ? () => undefined : undefined}
    >
      {s(v, 'label')}
    </Tag>
  ),
  imports: ['Tag'],
  extraImport: (v) => (b(v, 'icon') ? "import { Plus } from 'lucide-react';" : null),
  code(v) {
    const a = attrs(tag, v, ['label', 'removable', 'icon']) + (b(v, 'icon') ? ' icon={<Plus size={12} />}' : '') + (b(v, 'removable') ? ' onRemove={() => {}}' : '');
    return `<Tag${a}>${jsxText(s(v, 'label'))}</Tag>`;
  },
};

const spinner: PlaygroundDef = {
  id: 'spinner',
  label: 'Spinner',
  controls: [
    { name: 'size', kind: 'number', def: 24, min: 12, max: 64 },
    { name: 'label', kind: 'text', def: 'Loading' },
  ],
  render: (v) => <Spinner size={n(v, 'size')} label={s(v, 'label')} />,
  imports: ['Spinner'],
  code: (v) => `<Spinner${attrs(spinner, v)} />`,
};

export const PLAYGROUND: PlaygroundDef[] = [button, badge, alert, input, tag, progress, avatar, spinner];

export function defaults(def: PlaygroundDef): Values {
  return Object.fromEntries(def.controls.map((c) => [c.name, c.def]));
}

/** Read control values from URL params, ignoring anything invalid. */
export function readValues(def: PlaygroundDef, params: URLSearchParams): Values {
  const out = defaults(def);
  for (const c of def.controls) {
    const raw = params.get(c.name);
    if (raw === null) continue;
    if (c.kind === 'select' && c.options.includes(raw)) out[c.name] = raw;
    else if (c.kind === 'boolean') out[c.name] = raw === '1';
    else if (c.kind === 'text') out[c.name] = raw.slice(0, 120);
    else if (c.kind === 'number' && Number.isFinite(Number(raw))) out[c.name] = Math.min(c.max, Math.max(c.min, Number(raw)));
  }
  return out;
}

/** Only values that differ from their default go in the URL. */
export function writeValues(def: PlaygroundDef, v: Values): Record<string, string> {
  const out: Record<string, string> = {};
  for (const c of def.controls) {
    if (v[c.name] === c.def) continue;
    out[c.name] = typeof v[c.name] === 'boolean' ? (v[c.name] ? '1' : '0') : String(v[c.name]);
  }
  return out;
}

export function snippet(def: PlaygroundDef, v: Values): string {
  const names = def.imports.join(', ');
  const extra = def.extraImport?.(v);
  return `import { ${names} } from '@omega-os/ui';${extra ? `\n${extra}` : ''}\n\n${def.code(v)}`;
}
