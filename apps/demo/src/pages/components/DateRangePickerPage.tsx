import { useState } from 'react';
import { Badge, DateRangePicker } from '@omega-os/ui';
import type { DateRange } from '@omega-os/ui';
import { ComponentPage } from '../ComponentPage.js';

function Controlled() {
  const [r, setR] = useState<DateRange>({ start: '2026-03-10', end: '2026-03-14' });
  return (
    <div className="grid gap-2">
      <DateRangePicker label="Report period" value={r} onChange={setR} locale="en-GB" className="w-72" />
      <span className="font-mono text-xs text-ot-muted">{JSON.stringify(r)}</span>
    </div>
  );
}

export function DateRangePickerPage() {
  return (
    <ComponentPage
      title="DateRangePicker"
      desc="Pick a start and an end date in one calendar. The days between are highlighted."
      badges={
        <>
          <Badge tone="navy">range</Badge>
          <Badge tone="grey">keyboard</Badge>
        </>
      }
      importCode={`import { DateRangePicker } from '@omega-os/ui';

<DateRangePicker label="Period" onChange={(r) => console.log(r.start, r.end)} />`}
      preview={<DateRangePicker label="Period" locale="en-GB" helper="Click a first day, then a last day." className="w-72" />}
      variants={[
        {
          id: 'controlled',
          title: 'Controlled with bounds',
          desc: 'Values are ISO dates. Dates outside min and max are disabled.',
          code: `const [r, setR] = useState<DateRange>({ start: null, end: null });

<DateRangePicker value={r} onChange={setR} min="2026-01-01" max="2026-12-31" />`,
          demo: <Controlled />,
        },
      ]}
      propsRows={[
        { name: 'value', type: 'DateRange', defaultValue: '-', desc: 'Controlled range: { start, end } as ISO dates or null.' },
        { name: 'defaultValue', type: 'DateRange', defaultValue: '{ start: null, end: null }', desc: 'Initial range when uncontrolled.' },
        { name: 'onChange', type: '(range: DateRange) => void', defaultValue: '-', desc: 'Called on each pick. After the first click the end is null.' },
        { name: 'label', type: 'ReactNode', defaultValue: '-', desc: 'Label above the field.' },
        { name: 'name', type: 'string', defaultValue: '-', desc: 'Submits <name>-start and <name>-end through a plain form.' },
        { name: 'helper', type: 'string', defaultValue: '-', desc: 'Muted text below the field.' },
        { name: 'error', type: 'string', defaultValue: '-', desc: 'Error text. Replaces the helper.' },
        { name: 'min', type: 'string', defaultValue: '-', desc: 'Earliest allowed ISO date.' },
        { name: 'max', type: 'string', defaultValue: '-', desc: 'Latest allowed ISO date.' },
        { name: 'locale', type: 'string', defaultValue: "'id-ID'", desc: 'BCP 47 locale for names and display.' },
        { name: 'weekStart', type: '0 | 1', defaultValue: '1', desc: '0 = Sunday, 1 = Monday.' },
        { name: 'placeholder', type: 'string', defaultValue: "'Pick a date range'", desc: 'Shown when empty.' },
        { name: 'disabled', type: 'boolean', defaultValue: 'false', desc: 'Disable the field.' },
        { name: 'className', type: 'string', defaultValue: "''", desc: 'Extra classes on the wrapper.' },
      ]}
      propsNote="If the second click is earlier than the first, the two dates are swapped."
      rules={[
        'Use it for periods such as reports and bookings. Use DatePicker for a single date.',
        'Set min and max when only some dates are valid.',
        'Store the ISO strings, and format them only for display.',
      ]}
      a11y={[
        'Each day is a button with a full date label. Arrow keys move by day and week.',
        'Start and end days are marked aria-selected. Days between are marked with data-in-range.',
        'Escape closes the calendar. A hint says whether to pick the first or the last day.',
      ]}
      prev={{ to: '/components/date-picker', label: 'DatePicker' }}
      next={{ to: '/components/time-picker', label: 'TimePicker' }}
    />
  );
}
