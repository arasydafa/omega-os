import { useState } from 'react';
import { Badge, TimePicker } from '@omega-os/ui';
import { ComponentPage } from '../ComponentPage.js';

function Controlled() {
  const [t, setT] = useState<string | null>('09:30');
  return (
    <div className="grid gap-2">
      <TimePicker label="Start" value={t} onChange={setT} className="w-48" />
      <span className="font-mono text-xs text-ot-muted">value: {String(t)}</span>
    </div>
  );
}

export function TimePickerPage() {
  return (
    <ComponentPage
      title="TimePicker"
      desc="Pick a time of day from an hour column and a minute column. Values are 24-hour HH:mm."
      badges={
        <>
          <Badge tone="navy">24-hour</Badge>
          <Badge tone="grey">keyboard</Badge>
        </>
      }
      importCode={`import { TimePicker } from '@omega-os/ui';

<TimePicker label="Start" defaultValue="09:00" />`}
      preview={<TimePicker label="Start" defaultValue="09:00" helper="24-hour time." className="w-48" />}
      variants={[
        {
          id: 'controlled',
          title: 'Controlled',
          desc: 'onChange gets HH:mm, or null when cleared.',
          code: `const [t, setT] = useState<string | null>('09:30');

<TimePicker label="Start" value={t} onChange={setT} />`,
          demo: <Controlled />,
        },
        {
          id: 'limits',
          title: 'Step and limits',
          desc: 'Offer 15-minute slots inside office hours.',
          code: `<TimePicker label="Meeting" minuteStep={15} min="09:00" max="17:30" />`,
          demo: <TimePicker label="Meeting" minuteStep={15} min="09:00" max="17:30" className="w-48" />,
        },
      ]}
      propsRows={[
        { name: 'value', type: 'string | null', defaultValue: '-', desc: 'Controlled time as HH:mm.' },
        { name: 'defaultValue', type: 'string | null', defaultValue: 'null', desc: 'Initial time when uncontrolled.' },
        { name: 'onChange', type: '(time: string | null) => void', defaultValue: '-', desc: 'Called when a full time is chosen or cleared.' },
        { name: 'label', type: 'ReactNode', defaultValue: '-', desc: 'Label above the field.' },
        { name: 'name', type: 'string', defaultValue: '-', desc: 'Submits the time (HH:mm) through a plain form.' },
        { name: 'helper', type: 'string', defaultValue: '-', desc: 'Muted text below the field.' },
        { name: 'error', type: 'string', defaultValue: '-', desc: 'Error text. Replaces the helper.' },
        { name: 'minuteStep', type: '1 | 5 | 10 | 15 | 30', defaultValue: '5', desc: 'Interval of the minutes column.' },
        { name: 'min', type: 'string', defaultValue: '-', desc: 'Earliest allowed time, HH:mm.' },
        { name: 'max', type: 'string', defaultValue: '-', desc: 'Latest allowed time, HH:mm.' },
        { name: 'placeholder', type: 'string', defaultValue: "'Pick a time'", desc: 'Shown when empty.' },
        { name: 'disabled', type: 'boolean', defaultValue: 'false', desc: 'Disable the field.' },
        { name: 'className', type: 'string', defaultValue: "''", desc: 'Extra classes on the wrapper.' },
      ]}
      propsNote="Picking an hour keeps the current minute when it is allowed. Otherwise pick a minute to finish."
      rules={[
        'Use it for times of day. For a date and time, pair it with DatePicker.',
        'Choose a minuteStep that matches real slots. Do not offer minutes nobody can book.',
        'There is no AM/PM mode. Format the value yourself if you need it.',
      ]}
      a11y={[
        'Hours and minutes are two listboxes. Up, Down, Home and End move within a column.',
        'Disabled times stay visible and are skipped by the arrow keys.',
        'Escape closes the panel. The clear button has its own label.',
      ]}
      prev={{ to: '/components/date-range-picker', label: 'DateRangePicker' }}
      next={{ to: '/components/drawer', label: 'Drawer' }}
    />
  );
}
