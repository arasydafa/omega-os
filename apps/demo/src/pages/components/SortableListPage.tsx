import { useState } from 'react';
import { Badge, SortableList } from '@omega-os/ui';
import type { SortableItem } from '@omega-os/ui';
import { ComponentPage } from '../ComponentPage.js';

const initial = (names: string[]): SortableItem[] =>
  names.map((n) => ({ id: n.toLowerCase(), label: n, content: <span>{n}</span> }));

function Demo({ names, label }: { names: string[]; label: string }) {
  const [items, setItems] = useState(() => initial(names));
  return <SortableList label={label} items={items} onReorder={setItems} />;
}

export function SortableListPage() {
  return (
    <ComponentPage
      title="SortableList"
      desc="A vertical list the user can reorder by dragging a handle or with the keyboard."
      badges={
        <>
          <Badge tone="navy">drag handle</Badge>
          <Badge tone="grey">keyboard</Badge>
          <Badge tone="grey">announced</Badge>
        </>
      }
      importCode={`import { SortableList } from '@omega-os/ui';

const [items, setItems] = useState([
  { id: 'a', label: 'Triage', content: <span>Triage</span> },
  { id: 'b', label: 'Review', content: <span>Review</span> },
]);

<SortableList label="Steps" items={items} onReorder={setItems} />`}
      preview={<Demo label="Pipeline steps" names={['Triage', 'Review', 'Approve', 'Deploy']} />}
      variants={[
        {
          id: 'rich',
          title: 'Rich rows',
          desc: 'content is any node. label is the plain-text name used by the handle and the announcements.',
          code: `{ id: 'a', label: 'Triage', content: <div>…badges, buttons…</div> }`,
          demo: (
            <Demo label="Priorities" names={['Security fixes', 'Accessibility', 'Performance', 'New components']} />
          ),
        },
      ]}
      propsRows={[
        { name: 'items', type: '{ id: string; label: string; content: ReactNode }[]', defaultValue: '-', desc: 'Rows in their current order. id must be stable and unique.' },
        { name: 'onReorder', type: '(items: SortableItem[]) => void', defaultValue: '-', desc: 'Called with the new order each time an item moves. Store it in state.' },
        { name: 'label', type: 'string', defaultValue: '-', desc: 'Accessible name for the list.' },
        { name: 'className', type: 'string', defaultValue: "''", desc: 'Extra classes on the list.' },
      ]}
      doDont={{
        doTitle: 'Order that matters',
        doBody: 'Priorities, steps, rankings: places where the user decides the sequence.',
        dontTitle: 'Moving between lists',
        dontBody: 'Only reordering inside one vertical list is supported. Boards with several columns are not.',
      }}
      a11y={[
        'Each handle is a button. Space or Enter picks the row up, the arrow keys move it, Space or Enter drops it and Escape puts it back.',
        'Every step is announced through a polite live region ("Review moved to position 1 of 4").',
        'Dragging needs a pointer, but nothing depends on it: the keyboard path does the same.',
        'Leaving the handle with Tab drops the row where it is.',
      ]}
      rules={[
        'The component is controlled: keep the order in your own state and pass it back as items.',
        'Give every row a plain-text label, even when content is rich.',
        'The announcements can be translated with MessagesProvider.',
      ]}
      prev={{ to: '/components/resizable-panels', label: 'ResizablePanels' }}
      next={{ to: '/components/tag', label: 'Tag' }}
    />
  );
}
