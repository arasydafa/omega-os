import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Alert, CodeBlock, Tabs } from '@omega-os/ui';
import { ArrowRight } from 'lucide-react';

const SOURCES = [
  { id: 'github', label: 'GitHub' },
  { id: 'local', label: 'Local checkout' },
  { id: 'npm', label: 'npm' },
];

const INSTALL: Record<string, { note: ReactNode; code: string }> = {
  github: {
    note: 'Works today. The package builds itself during install, so expect a few seconds. Add #<commit> to pin a version.',
    code: 'npm install github:arasydafa/omega-os lucide-react',
  },
  local: {
    note: 'Best while you are changing the library itself. npm pack builds it and writes a tarball you can install anywhere.',
    code: `git clone https://github.com/arasydafa/omega-os
cd omega-os && npm install && npm pack   # omega-os-ui-<version>.tgz

# in your app
npm install ../omega-os/omega-os-ui-<version>.tgz lucide-react
# or link the checkout: npm install file:../omega-os lucide-react`,
  },
  npm: {
    note: 'Not published yet. This is the command once the package is on npm.',
    code: 'npm install @omega-os/ui lucide-react',
  },
};

function Step({ n, title, last, children }: { n: number; title: string; last?: boolean; children: ReactNode }) {
  return (
    <li className="relative grid grid-cols-[2.25rem_1fr] gap-x-4">
      <div className="flex flex-col items-center">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-navy text-sm font-extrabold text-white">{n}</span>
        {!last && <span aria-hidden="true" className="mt-1 w-px flex-1 bg-ot-border" />}
      </div>
      <div className={`min-w-0 ${last ? '' : 'pb-8'}`}>
        <h2 className="pt-1.5 text-lg font-bold">{title}</h2>
        <div className="mt-2 grid gap-3 text-sm text-ot-muted">{children}</div>
      </div>
    </li>
  );
}

export function GettingStartedPage() {
  const [source, setSource] = useState('github');
  const [tw, setTw] = useState('3');
  const install = INSTALL[source];

  return (
    <div className="mx-auto w-full max-w-3xl">
      <header className="mb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-navy-text">Getting started</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight md:text-4xl">From zero to a themed page</h1>
        <p className="mt-2 text-sm text-ot-muted md:text-base">
          Five steps. You need a React 18+ app that already uses Tailwind 3 or 4.
        </p>
      </header>

      <ol className="rounded-ot-lg border border-ot-border bg-ot-surface p-5 md:p-7">
        <Step n={1} title="Install the package">
          <Tabs tabs={SOURCES} value={source} onChange={setSource} label="Install source" />
          <p>{install.note}</p>
          <CodeBlock language="bash" code={install.code} />
          <p>
            Peers: <code className="font-mono text-ot-text">react</code>, <code className="font-mono text-ot-text">react-dom</code>,{' '}
            <code className="font-mono text-ot-text">tailwindcss</code> and{' '}
            <code className="font-mono text-ot-text">lucide-react</code>.
          </p>
        </Step>

        <Step n={2} title="Load the tokens">
          <p>
            Import the CSS variables once, at the entry of your app, so theme colors exist before anything renders. (On Tailwind 4 you
            can import them in your CSS instead, see the next step.)
          </p>
          <CodeBlock language="tsx" code={`// src/main.tsx\nimport '@omega-os/ui/tokens.css';`} />
        </Step>

        <Step n={3} title="Connect Tailwind">
          <Tabs
            tabs={[
              { id: '3', label: 'Tailwind 3' },
              { id: '4', label: 'Tailwind 4' },
            ]}
            value={tw}
            onChange={setTw}
            label="Tailwind version"
          />
          {tw === '3' ? (
            <>
              <p>
                The preset gives you the semantic classes (<code className="font-mono text-ot-text">bg-ot-surface</code>,{' '}
                <code className="font-mono text-ot-text">rounded-ot-md</code>). Include the library in{' '}
                <code className="font-mono text-ot-text">content</code> so its classes are not purged.
              </p>
              <CodeBlock
                language="js"
                code={`// tailwind.config.js
export default {
  presets: [require('@omega-os/ui/tailwind.preset.js')],
  content: ['./index.html', './src/**/*.{ts,tsx}', './node_modules/@omega-os/ui/dist/**/*.js'],
};`}
              />
            </>
          ) : (
            <>
              <p>
                Tailwind 4 has no config file. Import the tokens and the theme next to Tailwind in your CSS entry. The theme file
                already tells Tailwind to scan the library, and it keeps dark mode on the{' '}
                <code className="font-mono text-ot-text">.dark</code> class. Same class names as Tailwind 3.
              </p>
              <CodeBlock
                language="css"
                code={`/* src/index.css */
@import "tailwindcss";
@import "@omega-os/ui/tokens.css";
@import "@omega-os/ui/tailwind.css";`}
              />
            </>
          )}
        </Step>

        <Step n={4} title="Render a component">
          <CodeBlock
            language="tsx"
            code={`import { Alert, Button } from '@omega-os/ui';

export function Hello() {
  return (
    <div className="grid gap-3 bg-ot-bg p-6 text-ot-text">
      <Alert tone="success" title="It works.">Tokens and preset are wired.</Alert>
      <Button>Continue</Button>
    </div>
  );
}`}
          />
          <Alert tone="info" title="Next.js App Router.">
            Every component can be imported from a server component and is server-rendered. A component that takes a function (a{' '}
            <code className="font-mono">Table</code> <code className="font-mono">keyOf</code>, an <code className="font-mono">onClick</code>)
            must be rendered from your own <code className="font-mono">'use client'</code> file, as Next.js requires. A working Next.js 16 +
            Tailwind 4 app lives in <code className="font-mono">examples/next-tailwind4</code>, built in CI against the packed package.
          </Alert>
        </Step>

        <Step n={5} title="Turn on dark mode" last>
          <p>
            Dark mode is one class on <code className="font-mono text-ot-text">&lt;html&gt;</code>. Every component follows it.
          </p>
          <CodeBlock language="ts" code={`document.documentElement.classList.toggle('dark');`} />
          <Alert tone="info" title="Optional: Markdown.">
            The <code className="font-mono">Markdown</code> component needs{' '}
            <code className="font-mono">npm install react-markdown remark-gfm</code>. Everything else works without them.
          </Alert>
        </Step>
      </ol>

      <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
        <Link
          to="/foundations/colors"
          className="group flex items-center justify-between rounded-ot-md border border-ot-border bg-ot-surface p-4 transition-colors hover:border-navy"
        >
          <span>
            <span className="block text-sm font-bold">Learn the tokens</span>
            <span className="text-[13px] text-ot-muted">Colors, type, radius, icons</span>
          </span>
          <ArrowRight size={16} className="text-ot-muted transition-transform group-hover:translate-x-0.5" />
        </Link>
        <Link
          to="/components"
          className="group flex items-center justify-between rounded-ot-md border border-ot-border bg-ot-surface p-4 transition-colors hover:border-navy"
        >
          <span>
            <span className="block text-sm font-bold">Pick a component</span>
            <span className="text-[13px] text-ot-muted">Preview, usage, API</span>
          </span>
          <ArrowRight size={16} className="text-ot-muted transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}
