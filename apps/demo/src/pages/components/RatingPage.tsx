import { useState } from 'react';
import { Badge, Rating } from '@omega-os/ui';
import { ComponentPage } from '../ComponentPage.js';

function Controlled() {
  const [v, setV] = useState(3);
  return (
    <div className="grid gap-2">
      <Rating label="Quality" value={v} onChange={setV} />
      <span className="font-mono text-xs text-ot-muted">value: {v}</span>
    </div>
  );
}

export function RatingPage() {
  return (
    <ComponentPage
      title="Rating"
      desc="A row of stars to give or show a score. Press the chosen star again to clear it."
      badges={
        <>
          <Badge tone="navy">radiogroup</Badge>
          <Badge tone="grey">keyboard</Badge>
        </>
      }
      importCode={`import { Rating } from '@omega-os/ui';

<Rating label="Quality" onChange={(n) => console.log(n)} />`}
      preview={<Rating label="Quality" defaultValue={4} />}
      variants={[
        {
          id: 'controlled',
          title: 'Controlled',
          desc: 'onChange gets 1 to max, or 0 when cleared.',
          code: `const [v, setV] = useState(3);
<Rating label="Quality" value={v} onChange={setV} />`,
          demo: <Controlled />,
        },
        {
          id: 'readonly',
          title: 'Read-only and a different scale',
          desc: 'Use readOnly to show an average. max changes the number of stars.',
          code: `<Rating label="Average" value={4} readOnly />
<Rating label="Out of ten" max={10} defaultValue={7} />`,
          demo: (
            <div className="grid gap-2">
              <Rating label="Average" value={4} readOnly />
              <Rating label="Out of ten" max={10} defaultValue={7} />
            </div>
          ),
        },
      ]}
      propsRows={[
        { name: 'value', type: 'number', defaultValue: '-', desc: 'Controlled rating. 0 means none.' },
        { name: 'defaultValue', type: 'number', defaultValue: '0', desc: 'Initial rating when uncontrolled.' },
        { name: 'onChange', type: '(value: number) => void', defaultValue: '-', desc: 'Called with the new rating, or 0 when cleared.' },
        { name: 'max', type: 'number', defaultValue: '5', desc: 'Number of stars.' },
        { name: 'label', type: 'string', defaultValue: "'Rating'", desc: 'Accessible name of the group.' },
        { name: 'name', type: 'string', defaultValue: '-', desc: 'Submits the rating through a plain form. Nothing is sent while it is 0.' },
        { name: 'readOnly', type: 'boolean', defaultValue: 'false', desc: 'Show a score without letting people change it.' },
        { name: 'disabled', type: 'boolean', defaultValue: 'false', desc: 'Disable the stars.' },
        { name: 'className', type: 'string', defaultValue: "''", desc: 'Extra classes on the group.' },
      ]}
      propsNote="Whole stars only. Show half stars as text next to the row if you need them."
      rules={[
        'Pair it with a short label that says what is being rated.',
        'Show the number as text too when the score matters, for example 4.2 out of 5.',
        'Do not use it for more than about 10 steps. Use Slider.',
      ]}
      a11y={[
        'A radiogroup of stars. Each star is named “3 of 5”. The group has one tab stop.',
        'Arrow keys, Home and End change the rating. Pressing the chosen star clears it.',
        'The accessible names are translatable through MessagesProvider.',
      ]}
      prev={{ to: '/components/slider', label: 'Slider' }}
      next={{ to: '/components/date-picker', label: 'DatePicker' }}
    />
  );
}
