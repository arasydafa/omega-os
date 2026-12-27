import { useRef } from 'react';
import { Badge, Button, VirtualList } from '@omega-os/ui';
import { ComponentPage } from '../ComponentPage.js';

const ROWS = Array.from({ length: 10000 }, (_, i) => ({ id: i + 1, name: `Report ${i + 1}` }));
const NOTES = Array.from({ length: 2000 }, (_, i) => ({
  id: i + 1,
  text: `Note ${i + 1}. ${'This line wraps onto more lines when the list is narrow. '.repeat((i % 4) + 1)}`,
}));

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
      desc="Renders only the rows in view, so ten thousand rows scroll like ten. Rows can share one height, have known heights, or be measured as they render."
      badges={
        <>
          <Badge tone="navy">windowed</Badge>
          <Badge tone="grey">variable heights</Badge>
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
          id: 'measure',
          title: 'Rows of different heights',
          desc: 'Add measure when the height depends on the content (wrapping text, images). Rows are measured as they render; itemHeight is the estimate for rows not seen yet. If you already know each height, pass a function to itemHeight instead and skip measuring.',
          code: `<VirtualList measure itemHeight={56} height={240} items={notes} getKey={(n) => n.id} … />

// or, when heights are known up front:
<VirtualList itemHeight={(i, row) => (row.expanded ? 120 : 40)} … />`,
          demo: (
            <VirtualList
              label="Notes, measured"
              measure
              items={NOTES}
              itemHeight={56}
              height={240}
              getKey={(n) => n.id}
              renderItem={(n) => <p className="border-b border-ot-border px-3 py-2 text-[13px]">{n.text}</p>}
            />
          ),
        },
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
        { name: 'itemHeight', type: 'number | (index: number, item: T) => number', defaultValue: '-', desc: 'Row height in px: a number for equal rows, a function when each height is known. With measure it is only the estimate. Keep a function stable (useCallback), it is called for every row when the list changes.' },
        { name: 'measure', type: 'boolean', defaultValue: 'false', desc: 'Measure rows as they render and keep measuring (ResizeObserver). Rows then size to their content.' },
        { name: 'height', type: 'number', defaultValue: '-', desc: 'Height of the scrolling viewport in px.' },
        { name: 'renderItem', type: '(item: T, index: number) => ReactNode', defaultValue: '-', desc: 'Renders one row inside a box of itemHeight.' },
        { name: 'getKey', type: '(item: T, index: number) => string | number', defaultValue: 'index', desc: 'Stable key per item. Pass it when rows can be reordered or removed, and always with measure, which remembers heights by key.' },
        { name: 'overscan', type: 'number', defaultValue: '4', desc: 'Extra rows rendered above and below the viewport.' },
        { name: 'label', type: 'string', defaultValue: '-', desc: 'Accessible name for the list.' },
        { name: 'scrollRef', type: 'RefObject<HTMLDivElement | null>', defaultValue: '-', desc: 'Ref object for the scrolling element.' },
        { name: 'className', type: 'string', defaultValue: "''", desc: 'Extra classes on the scroll container.' },
      ]}
      doDont={{
        doTitle: 'Long, uniform lists',
        doBody: 'Use it from a few hundred rows up. Equal heights are the cheapest and the smoothest.',
        dontTitle: 'Short or variable lists',
        dontBody: 'Under a hundred rows a plain list is simpler. Measured rows can make the scrollbar shift while you scroll, so prefer known heights when you can.',
      }}
      a11y={[
        'The scroll area is a labelled list that takes focus, so arrow keys and Page Up/Down scroll it.',
        'Each row has aria-posinset and aria-setsize, so screen readers announce "3 of 10000" even though most rows are not in the DOM.',
        'Browser find (Ctrl+F) only sees rendered rows. Offer a search field for large sets.',
        'Tab stops inside rows work only for rows currently in view.',
      ]}
      rules={[
        'With a number or a function the row box has exactly that height: make the content fit it (truncate, do not wrap), or use measure.',
        'With measure, rows below the viewport use the estimate until they are seen, so the total height and scrollbar are approximate and can shift as rows are measured. Rows above the viewport are not corrected for, so a row that grows while you are scrolled below it moves the content.',
        'Give the list a label. It is a focusable region.',
        'For paged server data, Pagination is usually the better fit.',
      ]}
      prev={{ to: '/components/table', label: 'Table' }}
      next={{ to: '/components/tabs', label: 'Tabs' }}
    />
  );
}
