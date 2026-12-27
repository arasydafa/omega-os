'use client';

import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { useMessages } from '../messages.js';
import { EmptyState } from './EmptyState.js';
import { SearchBar } from './SearchBar.js';
import { Skeleton } from './Skeleton.js';

export type TableAlign = 'left' | 'center' | 'right';
export type SortDir = 'asc' | 'desc';

export interface TableColumn<T> {
  /** The row field to show and sort by. Autocompletes the fields of `T`; any other string works with `render`. */
  key: Extract<keyof T, string> | (string & {});
  header: ReactNode;
  /** Cell content. Defaults to the row's value under `key`. */
  render?: (row: T, index: number) => ReactNode;
  align?: TableAlign;
  /** Loading placeholder for this column. Defaults to a text-width bar. */
  skeleton?: ReactNode;
  /** Enables header-click sorting. */
  sortable?: boolean;
  /** Value used for sorting. Defaults to the column key lookup. */
  sortValue?: (row: T) => string | number | null | undefined;
  /** Value used for filtering. Defaults to sortValue ?? key lookup. */
  filterValue?: (row: T) => string | number | null | undefined;
}

export interface TableProps<T> {
  columns: TableColumn<T>[];
  rows: T[];
  keyOf: (row: T, index: number) => string | number;
  /** Key of the highlighted row. */
  selectedKey?: string | number | null;
  onRowClick?: (row: T) => void;
  /** Adds a checkbox column with a select-all box in the header. */
  selectable?: boolean;
  /** Controlled selection: the keys returned by keyOf. Omit for uncontrolled. */
  selectedKeys?: (string | number)[];
  defaultSelectedKeys?: (string | number)[];
  onSelectionChange?: (keys: (string | number)[]) => void;
  /** Accessible name of a row's checkbox, e.g. (row) => `Select ${row.name}`. Defaults to "Select row". */
  rowLabel?: (row: T) => string;
  loading?: boolean;
  loadingRows?: number;
  emptyTitle?: ReactNode;
  emptyDescription?: ReactNode;
  emptyAction?: ReactNode;
  /** Controlled sort. Omit both for uncontrolled. */
  sortKey?: string | null;
  sortDir?: SortDir | null;
  onSortChange?: (key: string | null, dir: SortDir | null) => void;
  /** @deprecated Use `onSortChange`. Still called, so nothing breaks. */
  onSort?: (key: string | null, dir: SortDir | null) => void;
  /** Renders a filter box above the table. */
  filterable?: boolean;
  /** Controlled filter text. Omit for uncontrolled. */
  filter?: string;
  onFilterChange?: (query: string) => void;
  /** @deprecated Use `onFilterChange`. Still called, so nothing breaks. */
  onFilter?: (query: string) => void;
  filterPlaceholder?: string;
  className?: string;
}

const ALIGN: Record<TableAlign, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

export function Table<T>({
  columns,
  rows,
  keyOf,
  selectedKey,
  onRowClick,
  selectable = false,
  selectedKeys: controlledSelection,
  defaultSelectedKeys = [],
  onSelectionChange,
  rowLabel,
  loading = false,
  loadingRows = 3,
  emptyTitle = 'No data',
  emptyDescription,
  emptyAction,
  sortKey: controlledKey,
  sortDir: controlledDir,
  onSort,
  onSortChange,
  filterable = false,
  filter: controlledFilter,
  onFilter,
  onFilterChange,
  filterPlaceholder = 'Filter rows…',
  className = '',
}: TableProps<T>) {
  const m = useMessages();
  const [innerSelection, setInnerSelection] = useState<(string | number)[]>(defaultSelectedKeys);
  const selection = controlledSelection !== undefined ? controlledSelection : innerSelection;
  const [innerKey, setInnerKey] = useState<string | null>(null);
  const [innerDir, setInnerDir] = useState<SortDir | null>(null);
  const [innerFilter, setInnerFilter] = useState('');
  const sortKey = controlledKey !== undefined ? controlledKey : innerKey;
  const sortDir = controlledDir !== undefined ? controlledDir : innerDir;
  const query = controlledFilter !== undefined ? controlledFilter : innerFilter;

  const cycleSort = (key: string) => {
    let nextKey: string | null = key;
    let nextDir: SortDir | null = 'asc';
    if (sortKey === key) {
      if (sortDir === 'asc') nextDir = 'desc';
      else {
        nextKey = null;
        nextDir = null;
      }
    }
    if (controlledKey === undefined) {
      setInnerKey(nextKey);
      setInnerDir(nextDir);
    }
    onSortChange?.(nextKey, nextDir);
    onSort?.(nextKey, nextDir);
  };

  const setQuery = (next: string) => {
    if (controlledFilter === undefined) setInnerFilter(next);
    onFilterChange?.(next);
    onFilter?.(next);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) =>
      columns.some((col) => {
        const get =
          col.filterValue ??
          col.sortValue ??
          ((r: T) => (r as Record<string, unknown>)[col.key] as string | number | null | undefined);
        const v = get(row);
        return v != null && String(v).toLowerCase().includes(q);
      }),
    );
  }, [rows, query, columns]);

  const sorted = useMemo(() => {
    if (!sortKey || !sortDir) return filtered;
    const col = columns.find((c) => c.key === sortKey);
    if (!col?.sortable) return filtered;
    const get = col.sortValue ?? ((row: T) => (row as Record<string, unknown>)[sortKey] as string | number | null | undefined);
    const dir = sortDir === 'asc' ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const va = get(a);
      const vb = get(b);
      if (va == null && vb == null) return 0;
      if (va == null) return 1;
      if (vb == null) return -1;
      if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir;
      return String(va).localeCompare(String(vb)) * dir;
    });
  }, [filtered, sortKey, sortDir, columns]);

  const commitSelection = (next: (string | number)[]) => {
    if (controlledSelection === undefined) setInnerSelection(next);
    onSelectionChange?.(next);
  };
  const shownKeys = sorted.map((row, i) => keyOf(row, i));
  const checkedShown = shownKeys.filter((k) => selection.includes(k));
  const allChecked = shownKeys.length > 0 && checkedShown.length === shownKeys.length;
  const someChecked = checkedShown.length > 0 && !allChecked;
  const toggleAll = () =>
    commitSelection(
      allChecked
        ? selection.filter((k) => !shownKeys.includes(k))
        : [...selection, ...shownKeys.filter((k) => !selection.includes(k))],
    );
  const toggleRow = (key: string | number) =>
    commitSelection(selection.includes(key) ? selection.filter((k) => k !== key) : [...selection, key]);

  const showEmpty = !loading && sorted.length === 0;
  return (
    <div className={`font-sans ${className}`}>
      {filterable ? (
        <div className="mb-3">
          <SearchBar value={query} onChange={setQuery} placeholder={filterPlaceholder} label="Filter table" />
        </div>
      ) : null}
      <p aria-live="polite" className="sr-only">
        {sorted.length} rows shown
      </p>
    <div className={`overflow-hidden rounded-ot-lg border border-ot-border bg-ot-bg font-sans ${className}`}>
      <table className="w-full border-collapse text-sm" aria-busy={loading || undefined}>
        <thead>
          <tr className="bg-ot-surface text-left text-xs uppercase tracking-wide text-ot-muted">
            {selectable ? (
              <th scope="col" className="w-10 px-3 py-2.5">
                <input
                  type="checkbox"
                  aria-label={m.selectAllRows}
                  checked={allChecked}
                  disabled={loading || shownKeys.length === 0}
                  ref={(el) => {
                    if (el) el.indeterminate = someChecked;
                  }}
                  onChange={toggleAll}
                  className="h-4 w-4 cursor-pointer accent-navy"
                />
              </th>
            ) : null}
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                aria-sort={col.sortable ? (sortKey === col.key ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none') : undefined}
                className={`px-3 py-2.5 font-semibold ${col.align ? ALIGN[col.align] : 'text-start'}`}
              >
                {col.sortable ? (
                  <button
                    type="button"
                    onClick={() => cycleSort(col.key)}
                    className="inline-flex items-center gap-1 uppercase tracking-wide transition-colors hover:text-ot-text"
                  >
                    {col.header}
                    {sortKey === col.key && sortDir === 'asc' ? (
                      <ArrowUp size={12} aria-hidden />
                    ) : sortKey === col.key && sortDir === 'desc' ? (
                      <ArrowDown size={12} aria-hidden />
                    ) : (
                      <ArrowUpDown size={12} aria-hidden className="opacity-50" />
                    )}
                  </button>
                ) : (
                  col.header
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading
            ? Array.from({ length: loadingRows }, (_, i) => (
                <tr key={`loading-${i}`} className="border-t border-ot-border">
                  {selectable ? <td className="w-10 px-3 py-2.5" /> : null}
                  {columns.map((col) => (
                    <td key={col.key} className={`px-3 py-2.5 ${col.align ? ALIGN[col.align] : 'text-start'}`}>
                      {col.skeleton ?? (
                        <span
                          className={`flex ${
                            col.align === 'right'
                              ? 'justify-end'
                              : col.align === 'center'
                                ? 'justify-center'
                                : 'justify-start'
                          }`}
                        >
                          <Skeleton className="h-5 w-3/4" />
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              ))
            : sorted.map((row, i) => {                const key = keyOf(row, i);
                const checked = selection.includes(key);
                const selected = (selectedKey != null && key === selectedKey) || (selectable && checked);
                return (
                  <tr
                    key={key}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    aria-selected={selected || undefined}
                    className={`border-t border-ot-border ${
                      onRowClick ? 'cursor-pointer hover:bg-ot-surface' : ''
                    } ${selected ? 'bg-navy-bg' : ''}`}
                  >
                    {selectable ? (
                      <td className="w-10 px-3 py-2.5">
                        <input
                          type="checkbox"
                          aria-label={rowLabel ? rowLabel(row) : m.selectRow}
                          checked={checked}
                          onClick={(e) => e.stopPropagation()}
                          onChange={() => toggleRow(key)}
                          className="h-4 w-4 cursor-pointer accent-navy"
                        />
                      </td>
                    ) : null}
                    {columns.map((col) => (
                      <td key={col.key} className={`px-3 py-2.5 text-ot-text ${col.align ? ALIGN[col.align] : 'text-start'}`}>
                        {col.render ? col.render(row, i) : ((row as Record<string, unknown>)[col.key] as ReactNode)}
                      </td>
                    ))}
                  </tr>
                );
              })}
        </tbody>
      </table>
      {showEmpty ? (
        <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
      ) : null}
      </div>
    </div>
  );
}
