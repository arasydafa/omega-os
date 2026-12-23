import { Filter, Settings } from 'lucide-react';
import { Badge, Button, Input, Popover } from '@omega-os/ui';
import { ComponentPage } from '../ComponentPage.js';

export function PopoverPage() {
  return (
    <ComponentPage
      title="Popover"
      desc="A small floating panel anchored to its trigger. Holds rich or interactive content, unlike Tooltip."
      badges={
        <>
          <Badge tone="navy">click to open</Badge>
          <Badge tone="grey">4 positions</Badge>
          <Badge tone="grey">interactive</Badge>
        </>
      }
      importCode={`import { Popover, Button } from '@omega-os/ui';

<Popover trigger={<Button variant="secondary">Filters</Button>} label="Filters">
  <p>Any content, including fields and buttons.</p>
</Popover>`}
      preview={
        <div className="flex min-h-[200px] items-start">
          <Popover
            label="Filters"
            trigger={
              <Button variant="secondary" icon={<Filter size={16} />}>
                Filters
              </Button>
            }
          >
            <div className="grid gap-2.5">
              <p className="text-[13px] font-semibold">Filter reports</p>
              <Input placeholder="Owner" aria-label="Owner" />
              <Button size="sm">Apply</Button>
            </div>
          </Popover>
        </div>
      }
      variants={[
        {
          id: 'positions',
          title: 'Positions',
          desc: 'Bottom by default. Pick the side with free space.',
          code: `<Popover position="right" trigger={<Button>Right</Button>}>…</Popover>
<Popover position="top" trigger={<Button>Top</Button>}>…</Popover>`,
          demo: (
            <div className="flex min-h-[140px] flex-wrap items-center gap-2.5 pl-1 pt-12">
              <Popover position="top" label="Top" trigger={<Button variant="secondary" size="sm">Top</Button>}>
                Opens above.
              </Popover>
              <Popover position="right" label="Right" trigger={<Button variant="secondary" size="sm">Right</Button>}>
                Opens to the right.
              </Popover>
            </div>
          ),
        },
        {
          id: 'controlled',
          title: 'Controlled',
          desc: 'Pass open and onOpenChange to drive it yourself, for example to close after Apply.',
          code: `const [open, setOpen] = useState(false);

<Popover open={open} onOpenChange={setOpen} trigger={<Button>Settings</Button>}>
  <Button size="sm" onClick={() => setOpen(false)}>Done</Button>
</Popover>`,
          demo: (
            <Popover label="Settings" defaultOpen trigger={<Button variant="ghost" icon={<Settings size={16} />}>Settings</Button>}>
              Starts open via defaultOpen.
            </Popover>
          ),
        },
      ]}
      propsRows={[
        { name: 'trigger', type: 'ReactElement', defaultValue: '-', desc: 'Single element that toggles the panel. Receives aria-expanded, aria-controls and onClick.' },
        { name: 'children', type: 'ReactNode', defaultValue: '-', desc: 'Panel content.' },
        { name: 'position', type: "'top' | 'bottom' | 'left' | 'right'", defaultValue: "'bottom'", desc: 'Panel side.' },
        { name: 'label', type: 'string', defaultValue: '-', desc: 'Accessible name for the panel.' },
        { name: 'open', type: 'boolean', defaultValue: '-', desc: 'Controlled open state. Omit for uncontrolled.' },
        { name: 'defaultOpen', type: 'boolean', defaultValue: 'false', desc: 'Initial state when uncontrolled.' },
        { name: 'onOpenChange', type: '(open: boolean) => void', defaultValue: '-', desc: 'Fired on toggle, outside press and ESC.' },
        { name: 'className', type: 'string', defaultValue: "''", desc: 'Extra classes on the panel.' },
      ]}
      doDont={{
        doTitle: 'Keep it small',
        doBody: 'A few fields or actions. Anything bigger or blocking is a Modal or Drawer.',
        dontTitle: 'Critical flows',
        dontBody: 'Do not hide required steps inside a popover. Users dismiss it by clicking away.',
      }}
      a11y={[
        'The trigger exposes aria-haspopup, aria-expanded and aria-controls.',
        'ESC closes and returns focus to the trigger. Pressing outside closes too.',
        'The panel is a labelled dialog. Give it a label when it has no visible heading.',
      ]}
      rules={[
        'Hover hints are Tooltip. Menus of commands are Dropdown. Popover is for free-form content.',
        'One popover open at a time.',
        'The panel is positioned relative to the trigger and can be clipped by an overflow-hidden parent.',
      ]}
      prev={{ to: '/components/pagination', label: 'Pagination' }}
      next={{ to: '/components/progress', label: 'Progress' }}
    />
  );
}
