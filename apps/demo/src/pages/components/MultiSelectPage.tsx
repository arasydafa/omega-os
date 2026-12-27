import { useState } from 'react';
import { Badge, MultiSelect } from '@omega-os/ui';
import { ComponentPage } from '../ComponentPage.js';

const TEAMS = [
  { value: 'design', label: 'Design' },
  { value: 'platform', label: 'Platform' },
  { value: 'security', label: 'Security' },
  { value: 'data', label: 'Data' },
  { value: 'support', label: 'Support' },
];

function Controlled() {
  const [v, setV] = useState<string[]>(['design', 'data']);
  return (
    <div className="grid gap-2">
      <MultiSelect label="Teams" options={TEAMS} value={v} onChange={setV} className="w-72" />
      <span className="font-mono text-xs text-ot-muted">value: {JSON.stringify(v)}</span>
    </div>
  );
}

export function MultiSelectPage() {
  return (
    <ComponentPage
      title="MultiSelect"
      desc="A searchable picker for several values. Picks show as removable chips inside the field."
      badges={
        <>
          <Badge tone="navy">multiple</Badge>
          <Badge tone="grey">searchable</Badge>
        </>
      }
      importCode={`import { MultiSelect } from '@omega-os/ui';

<MultiSelect label="Teams" options={[{ value: 'design', label: 'Design' }]} />`}
      preview={<MultiSelect label="Teams" options={TEAMS} defaultValue={['platform']} helper="Pick one or more." className="w-72" />}
      variants={[
        {
          id: 'controlled',
          title: 'Controlled',
          desc: 'onChange gets the full array of selected values.',
          code: `const [v, setV] = useState<string[]>(['design']);

<MultiSelect label="Teams" options={options} value={v} onChange={setV} />`,
          demo: <Controlled />,
        },
        {
          id: 'error',
          title: 'Error and disabled',
          desc: 'A disabled field hides the remove buttons.',
          code: `<MultiSelect label="Teams" options={options} error="Pick at least one." />
<MultiSelect label="Locked" options={options} defaultValue={['data']} disabled />`,
          demo: (
            <div className="grid gap-4">
              <MultiSelect label="Teams" options={TEAMS} error="Pick at least one." className="w-72" />
              <MultiSelect label="Locked" options={TEAMS} defaultValue={['data']} disabled className="w-72" />
            </div>
          ),
        },
      ]}
      propsRows={[
        { name: 'options', type: 'MultiSelectOption[]', defaultValue: '-', desc: 'List of { value, label }.' },
        { name: 'value', type: 'string[]', defaultValue: '-', desc: 'Controlled selection.' },
        { name: 'defaultValue', type: 'string[]', defaultValue: '[]', desc: 'Initial selection when uncontrolled.' },
        { name: 'onChange', type: '(value: string[]) => void', defaultValue: '-', desc: 'Called with the new selection.' },
        { name: 'label', type: 'ReactNode', defaultValue: '-', desc: 'Label above the field.' },
        { name: 'name', type: 'string', defaultValue: '-', desc: 'Submits every selected value under this name, one hidden input each.' },
        { name: 'placeholder', type: 'string', defaultValue: "'Select…'", desc: 'Shown while nothing is picked.' },
        { name: 'helper', type: 'string', defaultValue: '-', desc: 'Muted text below the field.' },
        { name: 'error', type: 'string', defaultValue: '-', desc: 'Error text. Replaces the helper.' },
        { name: 'disabled', type: 'boolean', defaultValue: 'false', desc: 'Disable the field and hide remove buttons.' },
        { name: 'className', type: 'string', defaultValue: "''", desc: 'Extra classes on the wrapper.' },
      ]}
      propsNote="The list stays open after a pick so you can choose several in a row."
      rules={[
        'Use it for 5 to about 100 options. For one value use Combobox or Select.',
        'For free text values (no fixed list) use TagInput.',
        'Always give it a label.',
      ]}
      a11y={[
        'The input is a combobox that controls a multiselectable listbox.',
        'Up and Down move the highlight, Enter toggles, Escape closes only the list.',
        'Backspace on an empty search removes the last chip. Each chip has a labelled remove button.',
      ]}
      prev={{ to: '/components/combobox', label: 'Combobox' }}
      next={{ to: '/components/command-palette', label: 'CommandPalette' }}
    />
  );
}
