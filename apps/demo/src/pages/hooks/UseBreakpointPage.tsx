import { Badge, BREAKPOINTS, useBreakpoint, useMediaQuery } from '@omega-os/ui';
import { ComponentPage } from '../ComponentPage.js';

function Live() {
  const current = useBreakpoint();
  const wide = useMediaQuery('(min-width: 900px)');
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  return (
    <div className="grid w-full gap-3">
      <div className="flex flex-wrap gap-2" aria-live="polite">
        {BREAKPOINTS.map((b) => (
          <span
            key={b.name}
            className={`rounded-full border px-3 py-1 text-xs font-bold ${
              b.name === current ? 'border-navy bg-navy text-white' : 'border-ot-border text-ot-muted'
            }`}
          >
            {b.name} · {b.min}+
          </span>
        ))}
      </div>
      <p className="text-sm text-ot-muted">
        <code className="font-mono text-ot-text">useBreakpoint()</code> is <strong className="text-ot-text">{current}</strong>. A custom
        query <code className="font-mono text-ot-text">(min-width: 900px)</code> is <strong className="text-ot-text">{String(wide)}</strong>.
        Reduced motion is <strong className="text-ot-text">{String(reduced)}</strong>. Resize the window to watch them change.
      </p>
    </div>
  );
}

export function UseBreakpointPage() {
  return (
    <ComponentPage
      title="useBreakpoint"
      desc="Know the current screen size in code, using the same breakpoints as the Tailwind classes. Includes useMediaQuery for any other query."
      badges={
        <>
          <Badge tone="navy">hook</Badge>
          <Badge tone="grey">sm 640 · md 768 · lg 1024 · xl 1280 · 2xl 1536</Badge>
        </>
      }
      importCode={`import { useBreakpoint, useMediaQuery } from '@omega-os/ui';

const bp = useBreakpoint();            // 'base' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'
const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');`}
      preview={<Live />}
      variants={[
        {
          id: 'switch',
          title: 'Render different structure',
          desc: 'Use CSS classes (hidden, md:block) when only the look changes. Use the hook when the markup itself differs.',
          code: `const bp = useBreakpoint();
const mobile = bp === 'base' || bp === 'sm';
return mobile ? <Drawer>...</Drawer> : <Sidebar />;`,
          demo: <span className="text-sm text-ot-muted">Prefer CSS first. Reach for the hook second.</span>,
        },
        {
          id: 'query',
          title: 'Any media query',
          desc: 'useMediaQuery takes any CSS media query and re-renders when it starts or stops matching.',
          code: `const dark = useMediaQuery('(prefers-color-scheme: dark)');
const touch = useMediaQuery('(pointer: coarse)');`,
          demo: <span className="text-sm text-ot-muted">Returns a boolean.</span>,
        },
        {
          id: 'ssr',
          title: 'Server rendering',
          desc: 'On the server there is no window, so useMediaQuery is false and useBreakpoint is base. The real value arrives right after mount, so avoid layout that depends on it for the first paint.',
          code: `// server: useBreakpoint() === 'base'
// client after mount: the real size`,
          demo: <span className="text-sm text-ot-muted">Safe to import in SSR code.</span>,
        },
      ]}
      propsRows={[
        { name: 'useBreakpoint()', type: "'base' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'", defaultValue: '-', desc: 'The widest breakpoint reached. Mobile first.' },
        { name: 'useMediaQuery(query)', type: 'string -> boolean', defaultValue: '-', desc: 'True while the query matches.' },
        { name: 'BREAKPOINTS', type: 'readonly { name, min }[]', defaultValue: '-', desc: 'The breakpoint names and min widths in px.' },
      ]}
      propsNote="The widths match Tailwind's defaults, which the OmegaOS preset keeps. See Breakpoints."
      rules={[
        'Prefer responsive classes. Use the hook only when the structure changes.',
        'Do not read the breakpoint during the first render to decide critical layout.',
        'For phones, test at 390px.',
      ]}
      prev={{ to: '/hooks/use-theme', label: 'useTheme' }}
      next={{ to: '/components', label: 'Components' }}
    />
  );
}
