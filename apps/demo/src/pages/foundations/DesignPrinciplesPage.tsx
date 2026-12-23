import { Check, X } from 'lucide-react';
import { Alert, Badge, Button } from '@omega-os/ui';
import { ComponentPage } from '../ComponentPage.js';

export function DesignPrinciplesPage() {
  return (
    <ComponentPage
      title="Design principles"
      desc="Five rules that decide the small questions, so every Omega product looks like it came from one hand."
      badges={
        <>
          <Badge tone="navy">navy primary</Badge>
          <Badge tone="danger">maroon = danger only</Badge>
        </>
      }
      importCode={`import '@omega-os/ui/tokens.css';
// Colors, radius, spacing and motion all come from tokens. Do not hardcode them.`}
      preview={
        <div className="grid w-full gap-2.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <Button icon={<Check size={16} />}>Save changes</Button>
            <Button variant="danger" icon={<X size={16} />}>
              Delete project
            </Button>
          </div>
          <Alert tone="info" title="One accent, one danger.">
            Navy leads. Maroon appears only when an action destroys something.
          </Alert>
        </div>
      }
      variants={[
        {
          id: 'color',
          title: '1. One primary, one danger',
          desc: 'Navy is the brand and the main action. Maroon is reserved for destructive actions and errors. Status colors carry meaning, never decoration.',
          code: `<Button>Save</Button>
<Button variant="danger">Delete</Button>`,
          demo: (
            <>
              <Button>Save</Button>
              <Button variant="danger">Delete</Button>
            </>
          ),
        },
        {
          id: 'tokens',
          title: '2. Tokens, never raw values',
          desc: 'Colors, radius, spacing, shadows and timing are tokens. A hex code in a component is a bug, because it will not follow the theme.',
          code: `<div className="rounded-ot-md border border-ot-border bg-ot-surface p-ot-4" />`,
          demo: <div className="rounded-ot-md border border-ot-border bg-ot-surface p-ot-4 text-sm text-ot-muted">Follows light and dark.</div>,
        },
        {
          id: 'shape',
          title: '3. Rounded everything',
          desc: 'No sharp corners. The radius is picked by the kind of element: 8 for fields, 12 for buttons, 16 for cards and dialogs.',
          code: `<Card className="rounded-ot-lg" />`,
          demo: <span className="rounded-ot-lg bg-navy px-4 py-2 text-sm font-bold text-white">Soft by default</span>,
        },
        {
          id: 'icons',
          title: '4. Lucide only, no emoji',
          desc: 'One icon per meaning, from the approved set. Emoji render differently on every platform and are never used in the UI.',
          code: `import { Trash2 } from 'lucide-react';
<Button variant="danger" icon={<Trash2 size={16} />}>Delete</Button>`,
          demo: <Button variant="secondary" icon={<Check size={16} />}>Consistent</Button>,
        },
        {
          id: 'themes',
          title: '5. Two themes, one class',
          desc: 'Light is the default. Dark is the dark class on the html element. A component never branches on the theme itself.',
          code: `document.documentElement.classList.toggle('dark');`,
          demo: <span className="text-sm text-ot-muted">See Dark mode.</span>,
        },
      ]}
      propsRows={[
        { name: 'Primary', type: 'navy #1E3A5F', defaultValue: '-', desc: 'Brand, main actions, selection.' },
        { name: 'Danger', type: 'maroon #7B1E26', defaultValue: '-', desc: 'Destructive actions and errors only.' },
        { name: 'Surfaces', type: 'ot-bg / surface', defaultValue: '-', desc: 'Theme-aware, flip with the class.' },
        { name: 'Icons', type: 'lucide', defaultValue: '-', desc: 'Approved set, no emoji.' },
      ]}
      propsNote="Each principle links to a foundation page with the exact tokens."
      rules={[
        'If a rule here and a component disagree, fix the component.',
        'Prefer a library component over hand-built markup.',
        'When unsure, pick the quieter option.',
      ]}
      prev={{ to: '/components', label: 'Components' }}
      next={{ to: '/foundations/typography', label: 'Typography' }}
    />
  );
}
