import { useState } from 'react';
import { Copy, Pencil, Trash2 } from 'lucide-react';
import { Badge, ContextMenu } from '@omega-os/ui';
import { ComponentPage } from '../ComponentPage.js';

function Demo() {
  const [last, setLast] = useState('none');
  return (
    <div className="grid gap-2">
      <ContextMenu
        label="File actions"
        items={[
          { label: 'Rename', icon: <Pencil size={14} aria-hidden />, onSelect: () => setLast('rename') },
          { label: 'Duplicate', icon: <Copy size={14} aria-hidden />, onSelect: () => setLast('duplicate') },
          { label: 'Archive', disabled: true },
          { label: 'Delete', icon: <Trash2 size={14} aria-hidden />, danger: true, onSelect: () => setLast('delete') },
        ]}
        className="grid h-32 w-72 place-items-center rounded-ot-lg border border-dashed border-ot-border bg-ot-surface font-sans text-sm text-ot-muted"
      >
        Right-click here
      </ContextMenu>
      <span className="font-mono text-xs text-ot-muted">last action: {last}</span>
    </div>
  );
}

export function ContextMenuPage() {
  return (
    <ComponentPage
      title="ContextMenu"
      desc="A menu that opens at the pointer on right click. It also opens from the keyboard."
      badges={
        <>
          <Badge tone="navy">overlay</Badge>
          <Badge tone="grey">keyboard</Badge>
        </>
      }
      importCode={`import { ContextMenu } from '@omega-os/ui';

<ContextMenu items={[{ label: 'Rename', onSelect: rename }]}>
  Right-click me
</ContextMenu>`}
      preview={<Demo />}
      variants={[]}
      propsRows={[
        { name: 'children', type: 'ReactNode', defaultValue: '-', desc: 'The region that opens the menu.' },
        { name: 'items', type: 'ContextMenuItem[]', defaultValue: '-', desc: 'Entries: label, icon, danger, disabled, onSelect.' },
        { name: 'label', type: 'string', defaultValue: "'Context menu'", desc: 'Accessible name of the menu.' },
        { name: 'className', type: 'string', defaultValue: "''", desc: 'Extra classes on the region.' },
      ]}
      propsNote="The menu is clamped to the viewport and closes on scroll, resize, outside click and Escape."
      rules={[
        'Never make it the only way to reach an action. Mirror each action in a visible control.',
        'Keep it short, and put destructive items last with danger set.',
        'Use Dropdown for menus opened by a button.',
      ]}
      a11y={[
        'The region is focusable. Shift+F10 or the menu key opens the menu at the region.',
        'Arrow keys, Home and End move between items. Enter or Space selects. Escape closes and returns focus.',
        'Disabled items stay visible, are skipped by the arrow keys and are marked aria-disabled.',
      ]}
      prev={{ to: '/components/dropdown', label: 'Dropdown' }}
      next={{ to: '/components/empty-state', label: 'EmptyState' }}
    />
  );
}
