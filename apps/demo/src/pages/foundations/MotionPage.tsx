import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Badge, Button } from '@omega-os/ui';
import { ComponentPage } from '../ComponentPage.js';

const ANIMS = [
  { cls: 'ot-anim-fade-in', label: 'fade-in' },
  { cls: 'ot-anim-fade-up', label: 'fade-up' },
  { cls: 'ot-anim-pop-in', label: 'pop-in' },
  { cls: 'ot-anim-slide-in-right', label: 'slide-in-right' },
];

function Replay() {
  const [run, setRun] = useState(0);
  return (
    <div className="grid w-full gap-3">
      <div className="flex flex-wrap gap-3">
        {ANIMS.map((a) => (
          <div key={`${a.label}-${run}`} className={`${a.cls} grid h-16 w-32 place-items-center rounded-ot-md bg-navy text-xs font-bold text-white`}>
            {a.label}
          </div>
        ))}
      </div>
      <div>
        <Button variant="secondary" size="sm" icon={<RotateCcw size={14} />} onClick={() => setRun((n) => n + 1)}>
          Replay
        </Button>
      </div>
    </div>
  );
}

export function MotionPage() {
  return (
    <ComponentPage
      title="Motion"
      desc="Short, eased, and optional. Motion explains a change, then gets out of the way."
      badges={
        <>
          <Badge tone="navy">120 / 200 / 300 ms</Badge>
          <Badge tone="grey">respects reduced motion</Badge>
        </>
      }
      importCode={`<div className="ot-anim-pop-in">Panel</div>
<button className="ot-transition">Hover me</button>`}
      preview={<Replay />}
      previewNote="Press Replay to run the entrance animations again."
      variants={[
        {
          id: 'transition',
          title: 'Interactive transition',
          desc: 'ot-transition animates hover and focus changes over the base duration with the out easing.',
          code: `<button className="ot-transition hover:bg-navy hover:text-white">Hover</button>`,
          demo: (
            <button type="button" className="ot-transition rounded-ot-md border border-ot-border px-4 py-2 text-sm font-semibold hover:bg-navy hover:text-white">
              Hover me
            </button>
          ),
        },
        {
          id: 'css',
          title: 'Custom animation',
          desc: 'Build your own from the duration and easing variables so it matches the rest.',
          code: `.card { transition: transform var(--ot-duration-base) var(--ot-ease-out); }`,
          demo: <span className="text-sm text-ot-muted">Same timing as the library.</span>,
        },
      ]}
      propsRows={[
        { name: '--ot-duration-fast', type: '120ms', defaultValue: '-', desc: 'Exits, small feedback.' },
        { name: '--ot-duration-base', type: '200ms', defaultValue: '-', desc: 'Most entrances and hovers.' },
        { name: '--ot-duration-slow', type: '300ms', defaultValue: '-', desc: 'Drawers, large layout motion.' },
        { name: '--ot-duration-chart', type: '700ms', defaultValue: '-', desc: 'Chart draw-in.' },
        { name: '--ot-duration-reveal', type: '650ms', defaultValue: '-', desc: 'Theme-toggle circular reveal.' },
        { name: '--ot-ease-out', type: 'cubic-bezier(0.16, 1, 0.3, 1)', defaultValue: '-', desc: 'Things arriving.' },
        { name: '--ot-ease-in', type: 'cubic-bezier(0.4, 0, 1, 1)', defaultValue: '-', desc: 'Things leaving.' },
        { name: '--ot-ease-smooth', type: 'cubic-bezier(0.65, 0, 0.35, 1)', defaultValue: '-', desc: 'Charts and reveals.' },
      ]}
      propsNote="Under prefers-reduced-motion the duration tokens resolve to 0ms, so everything plays instantly."
      rules={[
        'Enter with ease-out, leave with ease-in, and leave faster than you enter.',
        'Animate opacity and transform. Avoid animating layout properties.',
        'Never rely on motion alone to convey state.',
      ]}
      prev={{ to: '/foundations/elevation', label: 'Elevation' }}
      next={{ to: '/foundations/breakpoints', label: 'Breakpoints' }}
    />
  );
}
