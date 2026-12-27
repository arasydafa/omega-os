import { useState } from 'react';
import { Badge, SortableBoard } from '@omega-os/ui';
import type { SortableColumn } from '@omega-os/ui';
import { ComponentPage } from '../ComponentPage.js';

const card = (label: string) => ({ id: label.toLowerCase().replace(/\s+/g, '-'), label, content: <span>{label}</span> });

const initial = (): SortableColumn[] => [
  { id: 'todo', title: 'To do', items: [card('Write docs'), card('Fix focus ring'), card('Audit colours')] },
  { id: 'doing', title: 'In progress', items: [card('Review PR')] },
  { id: 'done', title: 'Done', items: [] },
];

function Demo() {
  const [columns, setColumns] = useState(initial);
  return <SortableBoard label="Task board" columns={columns} onChange={setColumns} />;
}

export function SortableBoardPage() {
  return (
    <ComponentPage
      title="SortableBoard"
      desc="Several columns of cards. Reorder inside a column or move a card to another, by dragging or with the keyboard."
      badges={
        <>
          <Badge tone="navy">between lists</Badge>
          <Badge tone="grey">keyboard</Badge>
          <Badge tone="grey">rtl aware</Badge>
        </>
      }
      importCode={`import { SortableBoard } from '@omega-os/ui';

const [columns, setColumns] = useState([
  { id: 'todo', title: 'To do', items: [{ id: 'a', label: 'Write docs', content: <span>Write docs</span> }] },
  { id: 'done', title: 'Done', items: [] },
]);

<SortableBoard label="Tasks" columns={columns} onChange={setColumns} />`}
      preview={<Demo />}
      variants={[]}
      propsRows={[
        { name: 'columns', type: '{ id: string; title: string; items: SortableItem[] }[]', defaultValue: '-', desc: 'Columns left to right, each with its cards. Item ids must be unique across the whole board.' },
        { name: 'onChange', type: '(columns: SortableColumn[]) => void', defaultValue: '-', desc: 'Called with the new columns each time a card moves. Store them in state.' },
        { name: 'label', type: 'string', defaultValue: '-', desc: 'Accessible name for the board.' },
        { name: 'className', type: 'string', defaultValue: "''", desc: 'Extra classes on the board.' },
      ]}
      doDont={{
        doTitle: 'Status and ownership',
        doBody: 'Kanban-style flows where a card belongs to exactly one column at a time.',
        dontTitle: 'Copying between lists',
        dontBody: 'A card moves, it is never duplicated. Copy or share actions are separate controls.',
      }}
      a11y={[
        'Each card has a handle button. Space or Enter picks it up, Up and Down move it inside its column, Left and Right move it to the neighbouring column, Space or Enter drops it, Escape puts it back.',
        'Under dir="rtl" the left and right keys follow the reading direction, because the first column sits on the right.',
        'Every move is announced through a polite live region with the column name and position ("Review PR moved to Done, position 1 of 2").',
        'Each column is a labelled list with its card count in the heading.',
      ]}
      rules={[
        'The board is controlled: keep the columns in your own state and pass them back.',
        'Give every card a plain-text label, even when content is rich.',
        'Empty columns still accept cards. The "No items" text can be translated with MessagesProvider.',
        'Columns share the width equally. On narrow screens wrap the board in a horizontally scrolling container.',
      ]}
      prev={{ to: '/components/sortable-list', label: 'SortableList' }}
      next={{ to: '/components/tag', label: 'Tag' }}
    />
  );
}
