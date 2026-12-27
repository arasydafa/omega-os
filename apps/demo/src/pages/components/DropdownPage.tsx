import { Badge, Button, Dropdown, useToast } from '@omega-os/ui';
import { ChevronDown } from 'lucide-react';
import { ComponentPage } from '../ComponentPage.js';

export function DropdownPage() {
  const toast = useToast();
  return (
    <ComponentPage
      title="Dropdown"
      desc="Menu near its trigger with flyout submenus up to three levels. Small menus use Dropdown, blocking confirms use Modal."
      badges={
        <>
          <Badge tone="navy">flyouts</Badge>
          <Badge tone="grey">3 levels max</Badge>
        </>
      }
      importCode={`import { Dropdown } from '@omega-os/ui';

<Dropdown
  trigger={<Button variant="secondary">Menu</Button>}
  items={[
    { label: 'Rename', onSelect: rename },
    { label: 'Delete', danger: true, onSelect: remove },
  ]}
/>`}
      preview={
        <Dropdown
          trigger={
            <Button variant="secondary">
              Menu <ChevronDown size={16} />
            </Button>
          }
          items={[
            { label: 'Rename', onSelect: () => toast.show('info', 'Rename picked.') },
            {
              label: 'More',
              children: [
                { label: 'Duplicate', onSelect: () => toast.show('info', 'Duplicate picked.') },
                {
                  label: 'Settings',
                  children: [{ label: 'Workspace', onSelect: () => toast.show('info', 'Workspace picked.') }],
                },
              ],
            },
            { label: 'Delete', danger: true, onSelect: () => toast.show('danger', 'Delete picked.') },
          ]}
        />
      }
      variants={[
        {
          id: 'danger',
          title: 'Danger item',
          desc: 'Maroon text marks the destructive choice. It still confirms in a Modal.',
          code: `{ label: 'Delete', danger: true, onSelect: confirmDelete }`,
          demo: <span className="text-sm text-ot-muted">Delete sits last and red in the preview above.</span>,
        },
        {
          id: 'nested',
          title: 'Nested flyouts',
          desc: 'Children open to the right. Three levels is the limit.',
          code: `{
  label: 'More',
  children: [{ label: 'Duplicate', onSelect: duplicate }],
}`,
          demo: <span className="text-sm text-ot-muted">Hover More in the preview above.</span>,
        },
      ]}
      propsRows={[
        { name: 'trigger', type: 'ReactNode', defaultValue: '-', desc: 'Element that toggles the menu.' },
        { name: 'items', type: 'DropdownItemDef[]', defaultValue: '-', desc: 'Rows: label, icon, danger, onSelect, children.' },
        { name: 'label', type: 'string', defaultValue: '-', desc: 'Accessible name for the menu.' },
        { name: 'className', type: 'string', defaultValue: "''", desc: 'Extra classes on the menu panel.' },
      ]}
      rules={[
        'Panel radius is 12, item radius is 8. Flyouts open right.',
        'Danger rows use maroon text and sit last.',
        'Three nesting levels max. Deeper trees hurt usability.',
      ]}
      doDont={{
        doTitle: 'Reversible menus.',
        doBody: 'Rename, duplicate, and view actions live in Dropdown.',
        dontTitle: 'Blocking confirms.',
        dontBody: 'Irreversible deletes belong in a Modal confirm.',
      }}
      a11y={[
        'Focus moves into the menu on open. Up, Down, Home and End walk the items, Escape closes and returns focus.',
        'The trigger gets aria-haspopup and aria-expanded.',
        'Menu items respond to Enter and Space.',
        'Hover opens flyouts. Touch uses tap.',
        'Danger rows read as text plus maroon, not color alone.',
      ]}
      prev={{ to: '/components/drawer', label: 'Drawer' }}
      next={{ to: '/components/empty-state', label: 'EmptyState' }}
    />
  );
}
