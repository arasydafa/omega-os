import { useState } from 'react';
import { Badge, Button, Table } from '@omega-os/ui';
import { ComponentPage } from '../ComponentPage.js';
import { DataDemo } from '../showcase-sections.js';

type Person = { id: number; name: string; role: string };
const PEOPLE: Person[] = [
  { id: 1, name: 'Alpha', role: 'Design' },
  { id: 2, name: 'Bravo', role: 'Platform' },
  { id: 3, name: 'Charlie', role: 'Security' },
];

function SelectableDemo() {
  const [keys, setKeys] = useState<(string | number)[]>([2]);
  return (
    <div className="grid w-full gap-3">
      <Table<Person>
        selectable
        selectedKeys={keys}
        onSelectionChange={setKeys}
        rowLabel={(r) => `Select ${r.name}`}
        columns={[
          { key: 'name', header: 'Name', sortable: true },
          { key: 'role', header: 'Team', sortable: true },
        ]}
        rows={PEOPLE}
        keyOf={(r) => r.id}
      />
      <div className="flex items-center gap-3">
        <span className="font-mono text-xs text-ot-muted">selected: {JSON.stringify(keys)}</span>
        <Button variant="secondary" size="sm" disabled={keys.length === 0} onClick={() => setKeys([])}>
          Clear
        </Button>
      </div>
    </div>
  );
}

export function TablePage() {
  return (
    <ComponentPage
      title="Table"
      desc="Typed rows with selection, header-click sorting, filter box, skeleton loading, and an empty fallback. Pagination usually sits below."
      badges={
        <>
          <Badge tone="navy">sortable</Badge>
          <Badge tone="grey">filterable</Badge>
          <Badge tone="info">skeletons</Badge>
        </>
      }
      importCode={`import { Table, Pagination } from '@omega-os/ui';

<Table<Tool>
  filterable
  columns={[
    { key: 'name', header: 'Tool', sortable: true },
    { key: 'status', header: 'Status', sortable: true },
  ]}
  rows={rows}
  keyOf={(r) => r.id}
/>`}
      preview={<DataDemo />}
      previewNote="Full data pattern: filter, sort, select a row, toggle skeletons, paginate."
      variants={[
        {
          id: 'sorting',
          title: 'Sorting',
          desc: 'Set sortable on a column; click the header to cycle asc → desc → off. Controlled via sortKey/sortDir/onSortChange when needed.',
          code: `{ key: 'name', header: 'Tool', sortable: true, sortValue: (r) => r.name }`,
          demo: <span className="text-sm text-ot-muted">Click a column header in the preview above.</span>,
        },
        {
          id: 'filter',
          title: 'Filtering',
          desc: 'filterable renders a search box with a live region. Control it with filter/onFilter, customize with filterPlaceholder.',
          code: `<Table filterable filterPlaceholder="Filter tools…" columns={columns} rows={rows} keyOf={(r) => r.id} />`,
          demo: <span className="text-sm text-ot-muted">Type in the filter box in the preview above.</span>,
        },
        {
          id: 'selection',
          title: 'Row selection',
          desc: 'selectable adds a checkbox column and a select-all box that follows the current filter. Use selectedKeys with onSelectionChange to control it, or defaultSelectedKeys to start with some rows picked. Name each box with rowLabel.',
          code: `const [keys, setKeys] = useState<(string | number)[]>([]);

<Table
  selectable
  selectedKeys={keys}
  onSelectionChange={setKeys}
  rowLabel={(r) => \`Select \${r.name}\`}
  columns={columns}
  rows={rows}
  keyOf={(r) => r.id}
/>`,
          demo: <SelectableDemo />,
        },
        {
          id: 'loading',
          title: 'Loading + empty',
          desc: 'loading swaps rows for skeleton bars (override per column with skeleton). Empty rows render emptyTitle/emptyDescription/emptyAction.',
          code: `<Table loading loadingRows={3} emptyTitle="No tools yet" columns={columns} rows={[]} keyOf={(r) => r.id} />`,
          demo: <span className="text-sm text-ot-muted">Toggle “Show skeletons” in the preview above.</span>,
        },
      ]}
      propsRows={[
        { name: 'columns', type: 'TableColumn<T>[]', defaultValue: '-', desc: 'Column defs: key, header, render, align, sortable, sortValue, filterValue, skeleton.' },
        { name: 'rows', type: 'T[]', defaultValue: '-', desc: 'Row data for the current page/slice.' },
        { name: 'keyOf', type: '(row, index) => string | number', defaultValue: '-', desc: 'Stable key per row.' },
        { name: 'selectedKey', type: 'string | number | null', defaultValue: '-', desc: 'Highlights one row; pair with onRowClick.' },
        { name: 'onRowClick', type: '(row) => void', defaultValue: '-', desc: 'Row click handler.' },
        { name: 'selectable', type: 'boolean', defaultValue: 'false', desc: 'Adds a checkbox column and a select-all box in the header.' },
        { name: 'selectedKeys', type: '(string | number)[]', defaultValue: '-', desc: 'Controlled selection, as the keys returned by keyOf.' },
        { name: 'defaultSelectedKeys', type: '(string | number)[]', defaultValue: '[]', desc: 'Initial selection when uncontrolled.' },
        { name: 'onSelectionChange', type: '(keys) => void', defaultValue: '-', desc: 'Called with the new set of selected keys.' },
        { name: 'rowLabel', type: '(row) => string', defaultValue: '-', desc: "Accessible name of a row's checkbox. Defaults to \"Select row\"." },
        { name: 'loading', type: 'boolean', defaultValue: 'false', desc: 'Swaps rows for skeletons.' },
        { name: 'loadingRows', type: 'number', defaultValue: '3', desc: 'Number of skeleton rows.' },
        { name: 'filterable', type: 'boolean', defaultValue: 'false', desc: 'Renders the filter box.' },
        { name: 'sortKey / sortDir / onSortChange / onSort', type: 'string | null, SortDir | null, fn', defaultValue: 'uncontrolled', desc: 'Controlled sorting. Omit for uncontrolled. onSort is the deprecated old name and still works.' },
        { name: 'filter', type: 'string', defaultValue: '-', desc: 'Controlled filter text. Omit for uncontrolled.' },
        { name: 'onFilterChange', type: '(query) => void', defaultValue: '-', desc: 'Fires with filter text.' },
        { name: 'onFilter', type: '(query) => void', defaultValue: '-', desc: 'Deprecated alias of onFilterChange. Still called.' },
        { name: 'filterPlaceholder', type: 'string', defaultValue: "'Filter rows…'", desc: 'Filter box hint.' },
        { name: 'emptyTitle', type: 'ReactNode', defaultValue: "'No data'", desc: 'Empty-state title.' },
        { name: 'emptyDescription', type: 'ReactNode', defaultValue: '-', desc: 'Empty-state helper line.' },
        { name: 'emptyAction', type: 'ReactNode', defaultValue: '-', desc: 'Empty-state button.' },
        { name: 'className', type: 'string', defaultValue: "''", desc: 'Extra classes on the table wrapper.' },
      ]}
      rules={[
        'Body copy uses Plus Jakarta Sans regular; status cells use one Badge tone per meaning.',
        'Row actions are 32px icon buttons with 12px gaps; destructive uses danger hover.',
        'Large sets always pair Table with Pagination and a row-count note.',
      ]}
      prev={{ to: '/components/submenu-bar', label: 'SubmenuBar' }}
      next={{ to: '/components/tabs', label: 'Tabs' }}
    />
  );
}
