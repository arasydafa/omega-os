import { useState } from 'react';
import { LayoutGrid, List } from 'lucide-react';
import { Badge, SegmentedControl } from '@omega-os/ui';
import { ComponentPage } from '../ComponentPage.js';

function Views() {
  const [view, setView] = useState('grid');
  return (
    <div className="grid gap-2">
      <SegmentedControl
        label="View"
        value={view}
        onChange={setView}
        options={[
          { value: 'grid', label: 'Grid', icon: <LayoutGrid size={14} aria-hidden /> },
          { value: 'list', label: 'List', icon: <List size={14} aria-hidden /> },
        ]}
      />
      <span className="font-mono text-xs text-ot-muted">view: {view}</span>
    </div>
  );
}

export function SegmentedControlPage() {
  return (
    <ComponentPage
      title="SegmentedControl"
      desc="A compact single-choice switcher for two to five short options, such as a view mode or a range."
      badges={
        <>
          <Badge tone="navy">single choice</Badge>
          <Badge tone="grey">arrow keys</Badge>
        </>
      }
      importCode={`import { SegmentedControl } from '@omega-os/ui';

<SegmentedControl
  label="Range"
  defaultValue="7d"
  options={[{ value: '24h', label: '24h' }, { value: '7d', label: '7d' }, { value: '30d', label: '30d' }]}
/>`}
      preview={
        <SegmentedControl
          label="Range"
          defaultValue="7d"
          options={[
            { value: '24h', label: '24h' },
            { value: '7d', label: '7d' },
            { value: '30d', label: '30d' },
          ]}
        />
      }
      variants={[
        {
          id: 'icons',
          title: 'With icons, controlled',
          desc: 'Icons are optional. Keep the text label so the option stays readable.',
          code: `const [view, setView] = useState('grid');

<SegmentedControl label="View" value={view} onChange={setView} options={[
  { value: 'grid', label: 'Grid', icon: <LayoutGrid size={14} aria-hidden /> },
  { value: 'list', label: 'List', icon: <List size={14} aria-hidden /> },
]} />`,
          demo: <Views />,
        },
        {
          id: 'small',
          title: 'Small and disabled option',
          desc: 'Use size sm in toolbars. Disabled options are skipped by the arrow keys.',
          code: `<SegmentedControl size="sm" label="Mode" options={[
  { value: 'a', label: 'Edit' },
  { value: 'b', label: 'Review', disabled: true },
  { value: 'c', label: 'Ship' },
]} />`,
          demo: (
            <SegmentedControl
              size="sm"
              label="Mode"
              options={[
                { value: 'a', label: 'Edit' },
                { value: 'b', label: 'Review', disabled: true },
                { value: 'c', label: 'Ship' },
              ]}
            />
          ),
        },
      ]}
      propsRows={[
        { name: 'options', type: 'SegmentOption[]', defaultValue: '-', desc: 'Each option has value, label, and optional icon and disabled.' },
        { name: 'value', type: 'string', defaultValue: '-', desc: 'Controlled value.' },
        { name: 'defaultValue', type: 'string', defaultValue: 'first option', desc: 'Initial value when uncontrolled.' },
        { name: 'onChange', type: '(value: string) => void', defaultValue: '-', desc: 'Called with the chosen value.' },
        { name: 'label', type: 'string', defaultValue: "'Options'", desc: 'Accessible name for the group.' },
        { name: 'size', type: "'sm' | 'md'", defaultValue: "'md'", desc: 'Control height.' },
        { name: 'className', type: 'string', defaultValue: "''", desc: 'Extra classes on the group.' },
      ]}
      propsNote="Use Tabs when each choice swaps a whole panel of content."
      rules={[
        'Two to five options with short labels. Longer lists belong in a Select.',
        'It changes a view or a filter in place. It should not submit anything.',
        'Always set label so the group has an accessible name.',
      ]}
      a11y={[
        'A radiogroup with one tab stop. Arrow keys, Home and End move the choice.',
        'The selected option is aria-checked. Disabled options are skipped.',
      ]}
      prev={{ to: '/components/radio-group', label: 'RadioGroup' }}
      next={{ to: '/components/switch', label: 'Switch' }}
    />
  );
}
