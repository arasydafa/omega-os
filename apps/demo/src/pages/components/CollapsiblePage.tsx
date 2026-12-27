import { Badge, Collapsible } from '@omega-os/ui';
import { ComponentPage } from '../ComponentPage.js';

export function CollapsiblePage() {
  return (
    <ComponentPage
      title="Collapsible"
      desc="One heading that shows or hides a region. For several linked sections use Accordion."
      badges={
        <>
          <Badge tone="navy">disclosure</Badge>
          <Badge tone="grey">controlled or uncontrolled</Badge>
        </>
      }
      importCode={`import { Collapsible } from '@omega-os/ui';

<Collapsible title="Advanced options">Extra settings go here.</Collapsible>`}
      preview={
        <Collapsible title="Advanced options" className="w-80">
          Retry limit, timeout and proxy settings live here.
        </Collapsible>
      }
      variants={[
        {
          id: 'open',
          title: 'Open by default, or controlled',
          desc: 'defaultOpen starts it open. Use open with onOpenChange to control it.',
          code: `<Collapsible title="Changelog" defaultOpen>…</Collapsible>

const [open, setOpen] = useState(false);
<Collapsible title="Details" open={open} onOpenChange={setOpen}>…</Collapsible>`,
          demo: (
            <Collapsible title="Changelog" defaultOpen className="w-80">
              Added NumberInput, MultiSelect and more.
            </Collapsible>
          ),
        },
      ]}
      propsRows={[
        { name: 'title', type: 'ReactNode', defaultValue: '-', desc: 'Heading inside the toggle button. Always visible.' },
        { name: 'open', type: 'boolean', defaultValue: '-', desc: 'Controlled open state.' },
        { name: 'defaultOpen', type: 'boolean', defaultValue: 'false', desc: 'Initial state when uncontrolled.' },
        { name: 'onOpenChange', type: '(open: boolean) => void', defaultValue: '-', desc: 'Called when the user toggles it.' },
        { name: 'children', type: 'ReactNode', defaultValue: '-', desc: 'The region that shows and hides.' },
        { name: 'className', type: 'string', defaultValue: "''", desc: 'Extra classes on the wrapper.' },
      ]}
      propsNote="Closed content is not rendered, so it cannot be tabbed into or found by the browser's find."
      rules={[
        'Use it for secondary details, not for content most people need.',
        'Keep the title short and specific. “More” says nothing.',
        'Use Accordion when several sections belong together.',
      ]}
      a11y={[
        'The title is a button with aria-expanded and aria-controls pointing at the region.',
        'Enter and Space toggle it. The focus ring shows on the button.',
      ]}
      prev={{ to: '/components/accordion', label: 'Accordion' }}
      next={{ to: '/components/alert', label: 'Alert' }}
    />
  );
}
