import { useState } from 'react';
import { Badge, Button, Field } from '@omega-os/ui';
import { ComponentPage } from '../ComponentPage.js';

function Signup() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const error = sent && !/^\S+@\S+\.\S+$/.test(email) ? 'Enter a valid email address.' : undefined;
  return (
    <form
      noValidate
      className="grid w-72 gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true);
      }}
    >
      <Field label="Email" helper="We never share it." error={error} required>
        {(a) => (
          <input
            {...a}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-10 w-full rounded-ot-md border border-ot-border bg-ot-bg px-3 text-sm text-ot-text outline-none focus:border-navy focus:shadow-ot-ring aria-[invalid=true]:border-danger"
          />
        )}
      </Field>
      <Button type="submit">Subscribe</Button>
    </form>
  );
}

export function FieldPage() {
  return (
    <ComponentPage
      title="Field"
      desc="Label, helper text and error text for any control. It wires the ids and ARIA attributes for you."
      badges={
        <>
          <Badge tone="navy">form</Badge>
          <Badge tone="grey">render prop</Badge>
        </>
      }
      importCode={`import { Field } from '@omega-os/ui';

<Field label="Email" error={errors.email} required>
  {(a) => <input type="email" {...a} />}
</Field>`}
      preview={<Signup />}
      previewNote="Submit with an empty or invalid email to see the error."
      variants={[
        {
          id: 'rhf',
          title: 'With react-hook-form and zod',
          desc: 'Field does not depend on either library. Spread register() next to the field props. The built-in Input, Select and Textarea also forward refs, so register works on them directly.',
          code: `const schema = z.object({ email: z.string().email('Enter a valid email address.') });
const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

<form onSubmit={handleSubmit(save)} noValidate>
  <Field label="Email" error={errors.email?.message} required>
    {(a) => <input type="email" {...a} {...register('email')} />}
  </Field>
</form>`,
          demo: <span className="text-sm text-ot-muted">Shown as code only: the docs app does not install either library.</span>,
        },
        {
          id: 'own',
          title: 'With a control from another library',
          desc: 'Anything that accepts id and the aria props works: a rich text editor, a native select, a custom picker.',
          code: `<Field label="Plan" helper="You can change it later.">
  {(a) => (
    <select {...a}>
      <option>Free</option>
      <option>Pro</option>
    </select>
  )}
</Field>`,
          demo: <span className="text-sm text-ot-muted">Same wiring as the preview above.</span>,
        },
      ]}
      propsRows={[
        { name: 'label', type: 'ReactNode', defaultValue: '-', desc: 'Visible label, tied to the control by id.' },
        { name: 'helper', type: 'ReactNode', defaultValue: '-', desc: 'Muted text under the control. Hidden when error is set.' },
        { name: 'error', type: 'ReactNode', defaultValue: '-', desc: 'Error text. Announced with role="alert" and sets aria-invalid.' },
        { name: 'required', type: 'boolean', defaultValue: 'false', desc: 'Adds an asterisk to the label and aria-required to the control.' },
        { name: 'children', type: '(control: FieldControlProps) => ReactNode', defaultValue: '-', desc: 'Render prop. Spread the argument onto your control: id, aria-describedby, aria-invalid, aria-required.' },
        { name: 'className', type: 'string', defaultValue: "''", desc: 'Extra classes on the wrapper.' },
      ]}
      propsNote="Input, Textarea, Select, Combobox and the other built-in fields already include a label and messages. Use Field for controls that do not."
      rules={[
        'Always give the field a label. A placeholder is not a label.',
        'Write errors that say how to fix the problem, not only that something is wrong.',
        'Show errors after the user leaves the field or submits, not on the first keystroke.',
      ]}
      a11y={[
        'The label is a real label for the control. Helper and error text are linked with aria-describedby.',
        'The error is announced as an alert and the control gets aria-invalid.',
        'The required asterisk is hidden from screen readers. aria-required carries the meaning.',
      ]}
      prev={{ to: '/components/input', label: 'Input' }}
      next={{ to: '/components/number-input', label: 'NumberInput' }}
    />
  );
}
