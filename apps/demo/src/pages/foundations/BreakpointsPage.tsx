import { useEffect, useState } from 'react';
import { Badge } from '@omega-os/ui';
import { ComponentPage } from '../ComponentPage.js';

const POINTS = [
  { name: 'base', min: 0, use: 'phones, one column' },
  { name: 'sm', min: 640, use: 'large phones' },
  { name: 'md', min: 768, use: 'tablets, two columns, sidebar appears' },
  { name: 'lg', min: 1024, use: 'laptops' },
  { name: 'xl', min: 1280, use: 'desktops' },
  { name: '2xl', min: 1536, use: 'wide screens, side rails' },
];

function useWidth() {
  const [w, setW] = useState(() => window.innerWidth);
  useEffect(() => {
    const on = () => setW(window.innerWidth);
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return w;
}

function Live() {
  const w = useWidth();
  const current = [...POINTS].reverse().find((p) => w >= p.min)?.name;
  return (
    <div className="grid w-full gap-3">
      <p className="text-sm text-ot-muted" aria-live="polite">
        Window is <strong className="text-ot-text">{w}px</strong> wide, so the active breakpoint is{' '}
        <strong className="text-ot-text">{current}</strong>. Resize the window to watch it change.
      </p>
      <div className="flex flex-wrap gap-2">
        {POINTS.map((p) => (
          <span
            key={p.name}
            className={`rounded-full border px-3 py-1 text-xs font-bold ${
              p.name === current ? 'border-navy bg-navy text-white' : 'border-ot-border text-ot-muted'
            }`}
          >
            {p.name} · {p.min}+
          </span>
        ))}
      </div>
    </div>
  );
}

export function BreakpointsPage() {
  return (
    <ComponentPage
      title="Breakpoints"
      desc="Mobile first. Write the phone layout, then add what changes as the screen grows."
      badges={
        <>
          <Badge tone="navy">sm 640 · md 768 · lg 1024</Badge>
          <Badge tone="grey">xl 1280 · 2xl 1536</Badge>
        </>
      }
      importCode={`<div className="grid gap-ot-4 md:grid-cols-2 xl:grid-cols-3">...</div>`}
      preview={<Live />}
      variants={[
        {
          id: 'mobile-first',
          title: 'Mobile first',
          desc: 'Unprefixed classes apply to every width. A prefix applies from that width up.',
          code: `<nav className="hidden md:block">Sidebar</nav>
<button className="md:hidden">Menu</button>`,
          demo: <span className="text-sm text-ot-muted">Menu button below 768px, sidebar from 768px.</span>,
        },
        {
          id: 'touch',
          title: 'Touch targets',
          desc: 'Keep interactive controls at least 40px tall on phones. The default Button and Input heights already do.',
          code: `<Button size="md">Save</Button>`,
          demo: <span className="text-sm text-ot-muted">Default controls are 40px tall.</span>,
        },
      ]}
      propsRows={POINTS.slice(1).map((p) => ({
        name: p.name,
        type: `${p.min}px`,
        defaultValue: '-',
        desc: `min-width: ${p.min}px. ${p.use[0].toUpperCase()}${p.use.slice(1)}.`,
      }))}
      propsNote="OmegaOS keeps Tailwind's default breakpoints. The preset does not change them."
      rules={[
        'Design for the narrowest screen first, then enhance.',
        'Never rely on hover for anything a phone user needs.',
        'Test at 390px width. Nothing may scroll sideways.',
      ]}
      prev={{ to: '/foundations/motion', label: 'Motion' }}
      next={{ to: '/foundations/icons', label: 'Icons' }}
    />
  );
}
