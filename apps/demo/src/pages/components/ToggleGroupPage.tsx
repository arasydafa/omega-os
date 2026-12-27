import { useState } from 'react';
import { Bold, Italic, Underline } from 'lucide-react';
import { Badge, ToggleGroup } from '@omega-os/ui';
import { ComponentPage } from '../ComponentPage.js';

const FORMAT = [
  { value: 'bold', label: '', icon: <Bold size={16} aria-hidden />, ariaLabel: 'Bold' },
  { value: 'italic', label: '', icon: <Italic size={16} aria-hidden />, ariaLabel: 'Italic' },
  { value: 'underline', label: '', icon: <Underline size={16} aria-hidden />, ariaLabel: 'Underline' },
];

function Controlled() {
  const [v, setV] = useState<string[]>(['bold']);
  return (
    <div className="grid gap-2">
      <ToggleGroup label="Text format" options={FORMAT} value={v} onChange={setV} />
      <span className="font-mono text-xs text-ot-muted">value: {JSON.stringify(v)}</span>
    </div>
  );
}

export function ToggleGroupPage() {
  return (
    <ComponentPage
      title="ToggleGroup"
      desc="Independent on and off buttons that sit together, such as Bold, Italic and Underline."
      badges={
        <>
          <Badge tone="navy">multiple</Badge>
          <Badge tone="grey">aria-pressed</Badge>
        </>
      }
      importCode={`import { ToggleGroup } from '@omega-os/ui';

<ToggleGroup
  label="Text format"
  options={[{ value: 'bold', label: 'Bold' }, { value: 'italic', label: 'Italic' }]}
/>`}
      preview={
        <ToggleGroup
          label="Format"
          defaultValue={['italic']}
          options={[
            { value: 'bold', label: 'Bold' },
            { value: 'italic', label: 'Italic' },
            { value: 'underline', label: 'Underline' },
          ]}
        />
      }
      variants={[
        {
          id: 'icons',
          title: 'Icon-only, controlled',
          desc: 'Give each icon-only option an ariaLabel. onChange gets the full set of pressed values.',
          code: `<ToggleGroup
  label="Text format"
  value={value}
  onChange={setValue}
  options={[{ value: 'bold', label: '', icon: <Bold size={16} aria-hidden />, ariaLabel: 'Bold' }]}
/>`,
          demo: <Controlled />,
        },
      ]}
      propsRows={[
        { name: 'options', type: 'ToggleGroupOption[]', defaultValue: '-', desc: 'Each: value, label, icon, ariaLabel, disabled.' },
        { name: 'value', type: 'string[]', defaultValue: '-', desc: 'Controlled set of pressed values.' },
        { name: 'defaultValue', type: 'string[]', defaultValue: '[]', desc: 'Initial pressed values when uncontrolled.' },
        { name: 'onChange', type: '(value: string[]) => void', defaultValue: '-', desc: 'Called with the new set of pressed values.' },
        { name: 'label', type: 'string', defaultValue: "'Options'", desc: 'Accessible name of the group.' },
        { name: 'disabled', type: 'boolean', defaultValue: 'false', desc: 'Disable every button.' },
        { name: 'className', type: 'string', defaultValue: "''", desc: 'Extra classes on the group.' },
      ]}
      propsNote="Several can be on at once. To pick exactly one, use SegmentedControl or RadioGroup."
      rules={[
        'Use it for formatting and filters that combine.',
        'Every icon-only option needs an ariaLabel.',
        'Do not use it for navigation. Use Tabs.',
      ]}
      a11y={[
        'The group is labelled, and each button exposes aria-pressed.',
        'Tab moves between buttons. Enter or Space toggles.',
      ]}
      prev={{ to: '/components/segmented-control', label: 'SegmentedControl' }}
      next={{ to: '/components/switch', label: 'Switch' }}
    />
  );
}
