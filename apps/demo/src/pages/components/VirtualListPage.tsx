import { useRef } from 'react';
import { Badge, Button, VirtualList } from '@omega-os/ui';
import { ComponentPage } from '../ComponentPage.js';

const ROWS = Array.from({ length: 10000 }, (_, i) => ({ id: i + 1, name: `Report ${i + 1}` }));

function Row({ name, id }: { name: string; id: number }) {
  return (
    <div className="flex h-full items-center justify-between border-b border-ot-border px-3">
      <span>{name}</span>
      <span className="text-xs text-ot-muted">#{id}</span>
    </div>
  );
}

function JumpDemo() {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div className="grid gap-2.5">
      <Button size="sm" variant="secondary" onClick={() => ref.current?.scrollTo({ top: 5000 * 36 })}>
        Jump to row 5001
      </Button>
      <VirtualList
        label="Reports, jump demo"
        scrollRef={ref}
        items={ROWS}
        itemHeight={36}
        height={220}
        getKey={(r) => r.id}
        renderItem={(r) => <Row {...r} />}
      />
    </div>
  );
}

export function VirtualListPage() {
  return (
    <ComponentPage
      title="VirtualList"
      desc="Renders only the rows in view, so ten thousand rows scroll like ten. Rows share one fixed height."
      badges={
        <>
          <Badge tone="navy">windowed</Badge>
          <Badge tone="grey">fixed row height</Badge>
          <Badge tone="grey">list semantics</Badge>
        </>
      }
      importCode={`import { VirtualList } from '@omega-os/ui';

<VirtualList
  label="Reports"
  items={rows}
  itemHeight={36}
  height={320}
  renderItem={(row) => <span>{row.name}</span>}
/>`}
      preview={
        <VirtualList
          label="Reports"
          items={ROWS}
          itemHeight={36}
          height={220}
          getKey={(r) => r.id}
          renderItem={(r) => <Row {...r} />}
        />
      }
      variants={[
        {
          id: 'jump',
          title: 'Jump to a row',
          desc: 'scrollRef gives you the scrolling element. Row i starts at i × itemHeight.',
          code: `const ref = useRef<HTMLDivElement>(null);
ref.current?.scrollTo({ top: index * 36 });

<VirtualList scrollRef={ref} … />`,
          demo: <JumpDemo />,
        },
      ]}
      propsRows={[
        { name: 'items', type: 'readonly T[]', defaultValue: '-', desc: 'The full data set.' },
        { name: 'itemHeight', type: 'number', defaultValue: '-', desc: 'Height of every row in px. Rows must be equal.' },
        { name: 'height', type: 'number', defaultValue: '-', desc: 'Height of the scrolling viewport in px.' },
        { name: 'renderItem', type: '(item: T, index: number) => ReactNode', defaultValue: '-', desc: 'Renders one row inside a box of itemHeight.' },
        { name: 'getKey', type: '(item: T, index: number) => string | number', defaultValue: 'index', desc: 'Stable key per item. Pass it when rows can be reordered or removed.' },
        { name: 'overscan', type: 'number', defaultValue: '4', desc: 'Extra rows rendered above and below the viewport.' },
        { name: 'label', type: 'string', defaultValue: '-', desc: 'Accessible name for the list.' },
        { name: 'scrollRef', type: 'RefObject<HTMLDivElement | null>', defaultValue: '-', desc: 'Ref object for the scrolling element.' },
        { name: 'className', type: 'string', defaultValue: "''", desc: 'Extra classes on the scroll container.' },
      ]}
      doDont={{
        doTitle: 'Long, uniform lists',
        doBody: 'Use it from a few hundred rows up, when every row has the same height.',
        dontTitle: 'Short or variable lists',
        dontBody: 'Under a hundred rows a plain list is simpler. Rows of different heights are not supported yet.',
      }}
      a11y={[
        'The scroll area is a labelled list that takes focus, so arrow keys and Page Up/Down scroll it.',
        'Each row has aria-posinset and aria-setsize, so screen readers announce "3 of 10000" even though most rows are not in the DOM.',
        'Browser find (Ctrl+F) only sees rendered rows. Offer a search field for large sets.',
        'Tab stops inside rows work only for rows currently in view.',
      ]}
      rules={[
        'Rows have a fixed height: make the row content fit it (truncate, do not wrap).',
        'Give the list a label. It is a focusable region.',
        'For paged server data, Pagination is usually the better fit.',
      ]}
      prev={{ to: '/components/table', label: 'Table' }}
      next={{ to: '/components/tabs', label: 'Tabs' }}
    />
  );
}
