import { Badge } from '@omega-os/ui';
import { ComponentPage } from '../ComponentPage.js';

const SHADOWS = [
  { cls: 'shadow-ot-sm', label: 'sm', use: 'cards at rest, inputs' },
  { cls: 'shadow-ot-md', label: 'md', use: 'dropdowns, popovers, tooltips' },
  { cls: 'shadow-ot-lg', label: 'lg', use: 'modals, drawers' },
];

export function ElevationPage() {
  return (
    <ComponentPage
      title="Elevation"
      desc="Three shadows, one focus ring, three layers. Higher means closer to the user."
      badges={
        <>
          <Badge tone="navy">sm / md / lg</Badge>
          <Badge tone="grey">z 20 / 40 / 50</Badge>
        </>
      }
      importCode={`<div className="shadow-ot-md rounded-ot-lg bg-ot-surface">Popover</div>
<input className="focus:shadow-ot-ring" />
<div className="z-ot-modal">Overlay</div>`}
      preview={
        <div className="flex flex-wrap gap-4">
          {SHADOWS.map((s) => (
            <div key={s.label} className={`grid h-24 w-40 content-center gap-0.5 rounded-ot-lg border border-ot-border bg-ot-surface p-3 text-xs ${s.cls}`}>
              <code className="font-mono font-bold">{s.cls}</code>
              <span className="text-ot-muted">{s.use}</span>
            </div>
          ))}
        </div>
      }
      variants={[
        {
          id: 'ring',
          title: 'Focus ring',
          desc: 'A soft 3px navy ring. Inputs show it on focus. Focus it with Tab to see it.',
          code: `<input className="rounded-ot-md border focus:shadow-ot-ring outline-none" />`,
          demo: (
            <input
              aria-label="Focus ring example"
              placeholder="Focus me"
              className="h-10 rounded-ot-md border border-ot-border bg-ot-bg px-3 text-sm text-ot-text outline-none transition-shadow focus:shadow-ot-ring"
            />
          ),
        },
        {
          id: 'layers',
          title: 'Layers',
          desc: 'Dropdowns, Popovers and Tooltips sit at 20. Modals, Drawers and the CommandPalette at 40. Toasts at 50 so they stay visible over a dialog. A Popover inside a Modal lifts itself to the modal layer.',
          code: `<div className="z-ot-dropdown" />  {/* 20 */}
<div className="z-ot-modal" />     {/* 40 */}
<div className="z-ot-toast" />     {/* 50 */}`,
          demo: <span className="text-sm text-ot-muted">Use the tokens, never a raw z-index number.</span>,
        },
      ]}
      propsRows={[
        { name: 'shadow-ot-sm', type: '0 1px 2px', defaultValue: '-', desc: 'Resting surfaces.' },
        { name: 'shadow-ot-md', type: '0 4px 12px', defaultValue: '-', desc: 'Floating panels.' },
        { name: 'shadow-ot-lg', type: '0 8px 24px', defaultValue: '-', desc: 'Dialogs and drawers.' },
        { name: 'shadow-ot-ring', type: '0 0 0 3px', defaultValue: '-', desc: 'Focus ring on fields.' },
        { name: 'z-ot-dropdown', type: '20', defaultValue: '-', desc: 'Menus, popovers, tooltips.' },
        { name: 'z-ot-modal', type: '40', defaultValue: '-', desc: 'Modal, Drawer, CommandPalette.' },
        { name: 'z-ot-toast', type: '50', defaultValue: '-', desc: 'Toasts.' },
      ]}
      propsNote="Shadows use the same values in both themes. On dark surfaces they are subtle, so the border does the separating."
      rules={[
        'Elevation shows layering, not decoration. A flat card needs no shadow.',
        'Keep the border on raised surfaces. In dark mode it carries the separation.',
        'Never remove the focus ring. Restyle it through the token if you must.',
        'Use the z tokens. A raw z-index breaks the dialog and toast order.',
      ]}
      prev={{ to: '/foundations/radius', label: 'Radius' }}
      next={{ to: '/foundations/motion', label: 'Motion' }}
    />
  );
}
