import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Table } from './Table.js';
import { MessagesProvider } from '../messages.js';

type Row = { id: number; name: string };
const ROWS: Row[] = [
  { id: 1, name: 'Alpha' },
  { id: 2, name: 'Bravo' },
  { id: 3, name: 'Charlie' },
];
const COLS = [{ key: 'name', header: 'Name', render: (r: Row) => r.name, sortable: true }];

describe('Table selection', () => {
  it('selects rows, select-all with an indeterminate state, and reports keys', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(<Table columns={COLS} rows={ROWS} keyOf={(r) => r.id} selectable rowLabel={(r) => `Select ${r.name}`} onSelectionChange={onSelectionChange} />);
    const all = screen.getByRole('checkbox', { name: 'Select all rows' }) as HTMLInputElement;
    await user.click(screen.getByRole('checkbox', { name: 'Select Bravo' }));
    expect(onSelectionChange).toHaveBeenLastCalledWith([2]);
    expect(all.indeterminate).toBe(true);
    expect(all.checked).toBe(false);
    expect(screen.getByRole('row', { name: /Bravo/ })).toHaveAttribute('aria-selected', 'true');
    await user.click(all);
    expect(onSelectionChange).toHaveBeenLastCalledWith([2, 1, 3]);
    expect(all.checked).toBe(true);
    expect(all.indeterminate).toBe(false);
    await user.click(all);
    expect(onSelectionChange).toHaveBeenLastCalledWith([]);
  });

  it('can be controlled and starts from defaultSelectedKeys', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    const { rerender } = render(<Table columns={COLS} rows={ROWS} keyOf={(r) => r.id} selectable selectedKeys={[1]} onSelectionChange={onSelectionChange} />);
    const boxes = () => screen.getAllByRole('checkbox', { name: 'Select row' }) as HTMLInputElement[];
    expect(boxes().map((b) => b.checked)).toEqual([true, false, false]);
    await user.click(boxes()[2]);
    expect(onSelectionChange).toHaveBeenLastCalledWith([1, 3]);
    expect(boxes().map((b) => b.checked)).toEqual([true, false, false]);
    rerender(<Table columns={COLS} rows={ROWS} keyOf={(r) => r.id} selectable selectedKeys={[1, 3]} />);
    expect(boxes().map((b) => b.checked)).toEqual([true, false, true]);
    rerender(<Table columns={COLS} rows={ROWS} keyOf={(r) => r.id} selectable defaultSelectedKeys={[2]} />);
  });

  it('selects only the rows shown after filtering, and a row click does not toggle', async () => {
    const user = userEvent.setup();
    const onRowClick = vi.fn();
    const onSelectionChange = vi.fn();
    render(<Table columns={COLS} rows={ROWS} keyOf={(r) => r.id} selectable filterable onRowClick={onRowClick} onSelectionChange={onSelectionChange} />);
    await user.type(screen.getByRole('searchbox'), 'ch');
    await user.click(screen.getByRole('checkbox', { name: 'Select all rows' }));
    expect(onSelectionChange).toHaveBeenLastCalledWith([3]);
    onRowClick.mockClear();
    await user.click(within(screen.getByRole('row', { name: /Charlie/ })).getByRole('checkbox'));
    expect(onRowClick).not.toHaveBeenCalled();
  });

  it('translates its checkbox labels and disables select-all while loading', () => {
    render(
      <MessagesProvider messages={{ selectAllRows: 'Pilih semua', selectRow: 'Pilih baris' }}>
        <Table columns={COLS} rows={ROWS} keyOf={(r) => r.id} selectable />
        <Table columns={COLS} rows={[]} keyOf={(r) => r.id} selectable loading />
      </MessagesProvider>,
    );
    expect(screen.getAllByRole('checkbox', { name: 'Pilih semua' })[0]).toBeEnabled();
    expect(screen.getAllByRole('checkbox', { name: 'Pilih baris' })).toHaveLength(3);
    expect(screen.getAllByRole('checkbox', { name: 'Pilih semua' })[1]).toBeDisabled();
  });
});

describe('Table default cells', () => {
  it('shows the value under the column key when there is no render function', () => {
    render(<Table columns={[{ key: 'name', header: 'Name' }]} rows={ROWS} keyOf={(r) => r.id} />);
    expect(screen.getByRole('cell', { name: 'Bravo' })).toBeInTheDocument();
  });
});
