import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import * as lib from '@omega-os/ui';
import { Badge, EmptyState, SearchBar } from '@omega-os/ui';
import indexSource from '../../../../../src/index.ts?raw';
import { PAGE_INDEX } from '../../search-index.js';

type Kind = 'Component' | 'Hook' | 'Function' | 'Constant';

interface Entry {
  name: string;
  kind: Kind;
  types: string[];
  to?: string;
}

/** `export type { A, B } from './components/X.js'` -> types keyed by source file name. */
function typesBySource(): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const m of indexSource.matchAll(/export type \{([^}]+)\} from '\.\/[^']*?([A-Za-z0-9_]+)\.js'/g)) {
    const names = m[1].split(',').map((s) => s.trim()).filter(Boolean);
    out.set(m[2], [...(out.get(m[2]) ?? []), ...names]);
  }
  return out;
}

/** `export { A, B } from './components/X.js'` -> runtime name -> source file name. */
function sourceOf(): Map<string, string> {
  const out = new Map<string, string>();
  for (const m of indexSource.matchAll(/export \{([^}]+)\} from '\.\/[^']*?([A-Za-z0-9_]+)\.js'/g)) {
    for (const n of m[1].split(',')) out.set(n.trim(), m[2]);
  }
  return out;
}

function kindOf(name: string, value: unknown): Kind {
  if (/^use[A-Z]/.test(name)) return 'Hook';
  const callable = typeof value === 'function' || (typeof value === 'object' && value !== null && '$$typeof' in value);
  if (callable && /^[A-Z]/.test(name)) return 'Component';
  return callable ? 'Function' : 'Constant';
}

function buildEntries(): Entry[] {
  const types = typesBySource();
  const sources = sourceOf();
  const docsByLabel = new Map(PAGE_INDEX.map((p) => [p.label, p.to]));
  return Object.entries(lib)
    .map(([name, value]) => {
      const src = sources.get(name);
      return {
        name,
        kind: kindOf(name, value),
        types: src ? types.get(src) ?? [] : [],
        to: docsByLabel.get(name),
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

const KIND_TONE: Record<Kind, 'navy' | 'info' | 'grey' | 'warning'> = {
  Component: 'navy',
  Hook: 'info',
  Function: 'grey',
  Constant: 'warning',
};

export function ApiReferencePage() {
  const entries = useMemo(buildEntries, []);
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const shown = q ? entries.filter((e) => `${e.name} ${e.kind} ${e.types.join(' ')}`.toLowerCase().includes(q)) : entries;
  const kinds = (Object.keys(KIND_TONE) as Kind[]).map((k) => [k, entries.filter((e) => e.kind === k).length] as const);

  return (
    <div className="mx-auto w-full max-w-3xl">
      <header className="mb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-navy-text">API reference</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight md:text-4xl">Everything the package exports</h1>
        <p className="mt-2 text-sm text-ot-muted md:text-base">
          Built from the live <code className="font-mono text-ot-text">@omega-os/ui</code> entry point, so it cannot drift from the code.
          Props for each component are on its own page.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {kinds.map(([k, n]) => (
            <Badge key={k} tone={KIND_TONE[k]}>
              {n} {k.toLowerCase()}
              {n === 1 ? '' : 's'}
            </Badge>
          ))}
        </div>
      </header>

      <SearchBar label="Filter exports" placeholder="Filter by name, kind or type" value={query} onChange={setQuery} className="mb-4" />

      {shown.length === 0 ? (
        <EmptyState title="No export matches" description={`Nothing named "${query}".`} />
      ) : (
        <ul className="divide-y divide-ot-border overflow-hidden rounded-ot-lg border border-ot-border bg-ot-surface">
          {shown.map((e) => (
            <li key={e.name} className="grid gap-1.5 p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2">
                  {e.to ? (
                    <Link to={e.to} className="font-mono text-sm font-bold text-navy-text underline-offset-2 hover:underline">
                      {e.name}
                    </Link>
                  ) : (
                    <span className="font-mono text-sm font-bold">{e.name}</span>
                  )}
                  <Badge tone={KIND_TONE[e.kind]}>{e.kind}</Badge>
                </p>
                {e.types.length > 0 && (
                  <p className="mt-1 break-words font-mono text-xs text-ot-muted">{e.types.join(' · ')}</p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-3 text-xs text-ot-muted" aria-live="polite">
        Showing {shown.length} of {entries.length} exports.
      </p>
    </div>
  );
}
