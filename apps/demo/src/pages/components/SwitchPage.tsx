import { useState } from 'react';
import { Badge, Switch } from '@omega-os/ui';
import { ComponentPage } from '../ComponentPage.js';

export function SwitchPage() {
  const [notify, setNotify] = useState(false);
  return (
    <ComponentPage
      title="Switch"
      desc="Instant on-off toggle for settings that apply immediately, no submit needed."
      badges={
        <>
          <Badge tone="navy">instant apply</Badge>
          <Badge tone="grey">controlled or uncontrolled</Badge>
        </>
      }
      importCode={`import { Switch } from '@omega-os/ui';

const [notify, setNotify] = useState(false);

<Switch checked={notify} onChange={setNotify} label="Enable notifications" />`}
      preview={<Switch checked={notify} onChange={setNotify} label="Enable notifications" />}
      variants={[
        {
          id: 'label',
          title: 'Labeled',
          desc: 'The label names the setting. The switch shows its state.',
          code: `<Switch checked={dark} onChange={setDark} label="Dark mode" />`,
          demo: <Switch checked={notify} onChange={setNotify} label="Enable notifications" />,
        },
        {
          id: 'disabled',
          title: 'Disabled',
          desc: 'Locked settings stay visible but dimmed.',
          code: `<Switch checked={false} onChange={() => {}} label="Locked" disabled />`,
          demo: <Switch checked={false} onChange={() => {}} label="Locked" disabled />,
        },
      ]}
      propsRows={[
        { name: 'checked', type: 'boolean', defaultValue: '-', desc: 'On or off for controlled use. Omit it to let Switch keep its own state.' },
        { name: 'defaultChecked', type: 'boolean', defaultValue: 'false', desc: 'Initial state when uncontrolled.' },
        { name: 'name', type: 'string', defaultValue: '-', desc: 'With a plain form: a hidden input with this name is submitted while the switch is on.' },
        { name: 'value', type: 'string', defaultValue: "'on'", desc: 'Value of that hidden input.' },
        { name: 'ref and other button props', type: 'ref, id, aria-*, data-*', defaultValue: '-', desc: 'Forwarded to the switch button. Give it aria-label when there is no label.' },
        { name: 'onChange', type: '(checked) => void', defaultValue: '-', desc: 'Fires with the next state.' },
        { name: 'label', type: 'ReactNode', defaultValue: '-', desc: 'Setting name beside the switch.' },
        { name: 'disabled', type: 'boolean', defaultValue: 'false', desc: 'Locked state.' },
        { name: 'className', type: 'string', defaultValue: "''", desc: 'Extra classes on the label.' },
      ]}
      rules={[
        'Switches apply instantly. Choices that need submit use Checkbox.',
        'Label the setting, not the action. Say Dark mode, not Turn on dark mode.',
        'Navy means on. Never use maroon for a switch.',
      ]}
      a11y={[
        'Role switch with checked state.',
        'Applies instantly. Announce the result.',
        'Label names the setting, not the action.',
      ]}
      prev={{ to: '/components/radio', label: 'Radio' }}
      next={{ to: '/components/carousel', label: 'Carousel' }}
    />
  );
}
