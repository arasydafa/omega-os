import { useState } from 'react';
import { Badge, OtpInput } from '@omega-os/ui';
import { ComponentPage } from '../ComponentPage.js';

function Controlled() {
  const [code, setCode] = useState('');
  const [done, setDone] = useState('');
  return (
    <div className="grid gap-2">
      <OtpInput length={6} value={code} onChange={setCode} onComplete={setDone} label="Verification code" />
      <span className="font-mono text-xs text-ot-muted">
        value: {JSON.stringify(code)} complete: {JSON.stringify(done)}
      </span>
    </div>
  );
}

export function OtpInputPage() {
  return (
    <ComponentPage
      title="OtpInput"
      desc="A one-time-code field with one box per character. It moves forward as you type and accepts a pasted code."
      badges={
        <>
          <Badge tone="navy">one-time code</Badge>
          <Badge tone="grey">paste</Badge>
        </>
      }
      importCode={`import { OtpInput } from '@omega-os/ui';

<OtpInput length={6} onComplete={(code) => verify(code)} />`}
      preview={<OtpInput length={6} helper="Enter the 6-digit code we sent you." />}
      variants={[
        {
          id: 'controlled',
          title: 'Controlled, with onComplete',
          desc: 'onComplete fires once, when every box is filled.',
          code: `const [code, setCode] = useState('');
<OtpInput length={6} value={code} onChange={setCode} onComplete={verify} />`,
          demo: <Controlled />,
        },
        {
          id: 'error',
          title: 'Error and a shorter code',
          desc: 'Use error after a failed check. pattern lets letters through for alphanumeric codes.',
          code: `<OtpInput length={4} error="That code is not right." />
<OtpInput length={6} pattern={/^[A-Za-z0-9]$/} label="Recovery code" />`,
          demo: (
            <div className="grid gap-4">
              <OtpInput length={4} error="That code is not right." />
              <OtpInput length={6} pattern={/^[A-Za-z0-9]$/} label="Recovery code" />
            </div>
          ),
        },
      ]}
      propsRows={[
        { name: 'length', type: 'number', defaultValue: '6', desc: 'Number of boxes.' },
        { name: 'value', type: 'string', defaultValue: '-', desc: 'Controlled value.' },
        { name: 'defaultValue', type: 'string', defaultValue: "''", desc: 'Initial value when uncontrolled.' },
        { name: 'onChange', type: '(value: string) => void', defaultValue: '-', desc: 'Called as the code changes.' },
        { name: 'onComplete', type: '(value: string) => void', defaultValue: '-', desc: 'Called once when every box is filled.' },
        { name: 'label', type: 'ReactNode', defaultValue: "'One-time code'", desc: 'Visible label and the accessible name of the group.' },
        { name: 'name', type: 'string', defaultValue: '-', desc: 'Submits the code through a plain form.' },
        { name: 'helper', type: 'string', defaultValue: '-', desc: 'Muted text under the boxes.' },
        { name: 'error', type: 'string', defaultValue: '-', desc: 'Error text. Replaces the helper and marks every box invalid.' },
        { name: 'pattern', type: 'RegExp', defaultValue: '/^\\d$/', desc: 'Which single characters are accepted. Digits by default.' },
        { name: 'disabled', type: 'boolean', defaultValue: 'false', desc: 'Disable every box.' },
        { name: 'className', type: 'string', defaultValue: "''", desc: 'Extra classes on the wrapper.' },
      ]}
      propsNote="The first box sets autocomplete=one-time-code, so phones can offer the code from an SMS."
      rules={[
        'Verify on onComplete so people do not need a button.',
        'Say where the code was sent, and offer a way to resend it.',
        'Never log or store the code in client state longer than needed.',
      ]}
      a11y={[
        'The boxes are one labelled group, and each box is named “Digit 3 of 6” (translatable with MessagesProvider).',
        'Arrow keys, Home and End move between boxes. Backspace clears and steps back.',
        'Pasting anywhere fills the boxes from that point.',
      ]}
      prev={{ to: '/components/number-input', label: 'NumberInput' }}
      next={{ to: '/components/select', label: 'Select' }}
    />
  );
}
