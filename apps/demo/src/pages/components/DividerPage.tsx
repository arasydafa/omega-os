import { Badge, Divider } from '@omega-os/ui';
import { ComponentPage } from '../ComponentPage.js';


export function DividerPage() {
  return (
    <ComponentPage
      title="Divider"
      desc="A thin rule that separates groups. Horizontal by default, vertical inside a row, optionally labeled."
      badges={
        <>
          <Badge tone="navy">horizontal</Badge>
          <Badge tone="grey">vertical</Badge>
          <Badge tone="grey">labeled</Badge>
        </>
      }
      importCode={`import { Divider } from '@omega-os/ui';

<Divider />
<Divider>or</Divider>`}
      preview={<div className="w-full max-w-sm text-sm text-ot-text">
          <p>Sign in with email</p>
          <Divider className="my-3">or</Divider>
          <p>Continue with a provider</p>
        </div>}
      variants={[
        {
          id: 'plain',
          title: 'Plain rule',
          desc: 'Without children it renders an hr.',
          code: `<Divider />`,
          demo: <div className="w-full"><Divider /></div>,
        },
        {
          id: 'vertical',
          title: 'Vertical',
          desc: 'Inside a flex row it stretches to the row height.',
          code: `<div className="flex h-6 items-center gap-3">
  <span>Docs</span>
  <Divider orientation="vertical" />
  <span>Changelog</span>
</div>`,
          demo: (
            <div className="flex h-6 items-center gap-3 text-sm text-ot-text">
              <span>Docs</span>
              <Divider orientation="vertical" />
              <span>Changelog</span>
            </div>
          ),
        },
      ]}
      propsRows={[
        { name: 'orientation', type: "'horizontal' | 'vertical'", defaultValue: "'horizontal'", desc: "Direction of the rule." },
        { name: 'children', type: "ReactNode", defaultValue: "-", desc: "Label shown in the middle of a horizontal divider." },
        { name: 'className', type: "string", defaultValue: "''", desc: "Extra classes, such as vertical margins." },
      ]}
      propsNote="Prefer spacing and grouping first. Use a divider only when the structure needs a visible break."
      rules={[
        'Use the divider between peers, not around a single block.',
        'Keep labels to one or two words, like or and more.',
        'A plain divider is an hr, a labeled or vertical one has role separator.',
      ]}
      prev={{ to: '/components/container', label: 'Container' }}
      next={{ to: '/components/visually-hidden', label: 'VisuallyHidden' }}
    />
  );
}
