import { useState } from 'react';
import { Badge, RadioGroup } from '@omega-os/ui';
import { ComponentPage } from '../ComponentPage.js';

const PLANS = [
  { value: 'free', label: 'Free', description: 'For trying things out.' },
  { value: 'team', label: 'Team', description: 'Shared workspaces.' },
  { value: 'scale', label: 'Scale', description: 'Priority support.', disabled: true },
];

function Controlled() {
  const [plan, setPlan] = useState('team');
  return (
    <div className="grid gap-2">
      <RadioGroup label="Plan" options={PLANS} value={plan} onChange={setPlan} />
      <span className="font-mono text-xs text-ot-muted">value: {plan}</span>
    </div>
  );
}

export function RadioGroupPage() {
  return (
    <ComponentPage
      title="RadioGroup"
      desc="A set of radios with one legend, one name, and one value. Use it instead of wiring Radio by hand."
      badges={
        <>
          <Badge tone="navy">single choice</Badge>
          <Badge tone="grey">controlled or uncontrolled</Badge>
        </>
      }
      importCode={`import { RadioGroup } from '@omega-os/ui';

<RadioGroup
  label="Plan"
  options={[{ value: 'free', label: 'Free' }, { value: 'team', label: 'Team' }]}
  defaultValue="free"
  onChange={(v) => console.log(v)}
/>`}
      preview={<RadioGroup label="Plan" options={PLANS} defaultValue="free" helper="You can change this later." />}
      variants={[
        {
          id: 'controlled',
          title: 'Controlled',
          desc: 'Pass value and onChange to own the state.',
          code: `const [plan, setPlan] = useState('team');

<RadioGroup label="Plan" options={PLANS} value={plan} onChange={setPlan} />`,
          demo: <Controlled />,
        },
        {
          id: 'row',
          title: 'Row with an error',
          desc: 'Use direction row for short labels. Error text replaces the helper.',
          code: `<RadioGroup
  label="Size"
  direction="row"
  options={[{ value: 's', label: 'S' }, { value: 'm', label: 'M' }]}
  error="Pick a size."
/>`,
          demo: (
            <RadioGroup
              label="Size"
              direction="row"
              options={[
                { value: 's', label: 'S' },
                { value: 'm', label: 'M' },
              ]}
              error="Pick a size."
            />
          ),
        },
      ]}
      propsRows={[
        { name: 'options', type: 'RadioGroupOption[]', defaultValue: '-', desc: 'Each option has value, label, and optional description and disabled.' },
        { name: 'value', type: 'string', defaultValue: '-', desc: 'Controlled value.' },
        { name: 'defaultValue', type: 'string', defaultValue: '-', desc: 'Initial value when uncontrolled.' },
        { name: 'onChange', type: '(value: string) => void', defaultValue: '-', desc: 'Called with the chosen value.' },
        { name: 'name', type: 'string', defaultValue: 'generated', desc: 'Shared name for the radios.' },
        { name: 'label', type: 'ReactNode', defaultValue: '-', desc: 'Legend for the group.' },
        { name: 'helper', type: 'ReactNode', defaultValue: '-', desc: 'Muted text under the group.' },
        { name: 'error', type: 'ReactNode', defaultValue: '-', desc: 'Error text. Announced as an alert and replaces the helper.' },
        { name: 'direction', type: "'column' | 'row'", defaultValue: "'column'", desc: 'Layout of the options.' },
        { name: 'disabled', type: 'boolean', defaultValue: 'false', desc: 'Disable every option.' },
        { name: 'className', type: 'string', defaultValue: "''", desc: 'Extra classes on the fieldset.' },
      ]}
      propsNote="Options reuse the Radio component, so spacing and focus match."
      rules={[
        'Use a group for two to six exclusive choices. Use a Select beyond that.',
        'Always set a label so the group has a name.',
        'Pre-select the safest default when one exists.',
      ]}
      a11y={[
        'Renders a fieldset with a legend, so screen readers announce the group name.',
        'Helper and error text are linked to the group with aria-describedby.',
        'Arrow keys move between options, as with native radios.',
      ]}
      prev={{ to: '/components/radio', label: 'Radio' }}
      next={{ to: '/components/segmented-control', label: 'SegmentedControl' }}
    />
  );
}
