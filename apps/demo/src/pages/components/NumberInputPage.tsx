import { useState } from 'react';
import { Badge, NumberInput } from '@omega-os/ui';
import { ComponentPage } from '../ComponentPage.js';

function Controlled() {
  const [n, setN] = useState<number | null>(3);
  return (
    <div className="grid gap-2">
      <NumberInput label="Seats" value={n} onChange={setN} min={1} max={20} />
      <span className="font-mono text-xs text-ot-muted">value: {String(n)}</span>
    </div>
  );
}

export function NumberInputPage() {
  return (
    <ComponentPage
      title="NumberInput"
      desc="A number field with minus and plus buttons, arrow-key stepping, and clamping to min and max."
      badges={
        <>
          <Badge tone="navy">stepper</Badge>
          <Badge tone="grey">controlled or uncontrolled</Badge>
        </>
      }
      importCode={`import { NumberInput } from '@omega-os/ui';

<NumberInput label="Quantity" defaultValue={1} min={1} max={10} />`}
      preview={<NumberInput label="Quantity" defaultValue={2} min={1} max={10} helper="Between 1 and 10." className="w-48" />}
      variants={[
        {
          id: 'controlled',
          title: 'Controlled',
          desc: 'onChange gets a number, or null when the field is emptied.',
          code: `const [n, setN] = useState<number | null>(3);

<NumberInput label="Seats" value={n} onChange={setN} min={1} max={20} />`,
          demo: <Controlled />,
        },
        {
          id: 'step',
          title: 'Decimal step with an error',
          desc: 'Steps are rounded to avoid floating-point drift.',
          code: `<NumberInput label="Rate" defaultValue={0.5} step={0.1} error="Too low." />`,
          demo: <NumberInput label="Rate" defaultValue={0.5} step={0.1} error="Too low." className="w-48" />,
        },
      ]}
      propsRows={[
        { name: 'value', type: 'number | null', defaultValue: '-', desc: 'Controlled value.' },
        { name: 'defaultValue', type: 'number | null', defaultValue: 'null', desc: 'Initial value when uncontrolled.' },
        { name: 'onChange', type: '(value: number | null) => void', defaultValue: '-', desc: 'Called when a value is committed.' },
        { name: 'min', type: 'number', defaultValue: '-', desc: 'Lowest allowed value.' },
        { name: 'max', type: 'number', defaultValue: '-', desc: 'Highest allowed value.' },
        { name: 'step', type: 'number', defaultValue: '1', desc: 'Amount per button press or arrow key.' },
        { name: 'label', type: 'ReactNode', defaultValue: '-', desc: 'Label above the field.' },
        { name: 'name', type: 'string', defaultValue: '-', desc: 'Submits the number through a plain form.' },
        { name: 'helper', type: 'ReactNode', defaultValue: '-', desc: 'Muted text below the field.' },
        { name: 'error', type: 'ReactNode', defaultValue: '-', desc: 'Error text. Replaces the helper.' },
        { name: 'placeholder', type: 'string', defaultValue: '-', desc: 'Shown when empty.' },
        { name: 'disabled', type: 'boolean', defaultValue: 'false', desc: 'Disable the field and both buttons.' },
        { name: 'className', type: 'string', defaultValue: "''", desc: 'Extra classes on the wrapper.' },
      ]}
      propsNote="Typing is free-form until the field loses focus, then the value is clamped."
      rules={[
        'Use it for quantities and small ranges. Use a Slider for rough values.',
        'Set min and max so the buttons disable at the edges.',
        'Do not use it for IDs, phone numbers, or card numbers. Use Input.',
      ]}
      a11y={[
        'The field is a spinbutton with aria-valuenow, aria-valuemin and aria-valuemax.',
        'Up and Down arrows step the value. The buttons are skipped by Tab.',
        'Helper and error text are tied with aria-describedby.',
      ]}
      prev={{ to: '/components/input', label: 'Input' }}
      next={{ to: '/components/select', label: 'Select' }}
    />
  );
}
