import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MultiSelect } from './MultiSelect.js';
import { ContextMenu } from './ContextMenu.js';
import { Modal } from './Modal.js';

const OPTS = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Bravo' },
  { value: 'c', label: 'Charlie' },
];

describe('MultiSelect', () => {
  it('toggles several options, filters, and stays open', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<MultiSelect label="Teams" options={OPTS} onChange={onChange} />);
    const input = screen.getByRole('combobox', { name: 'Teams' });
    await user.click(input);
    expect(screen.getByRole('listbox')).toHaveAttribute('aria-multiselectable', 'true');
    await user.click(screen.getByRole('option', { name: 'Alpha' }));
    await user.click(screen.getByRole('option', { name: 'Charlie' }));
    expect(onChange).toHaveBeenLastCalledWith(['a', 'c']);
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remove Alpha' })).toBeInTheDocument();
    await user.type(input, 'brav');
    expect(screen.getAllByRole('option')).toHaveLength(1);
    await user.keyboard('{Enter}');
    expect(onChange).toHaveBeenLastCalledWith(['a', 'c', 'b']);
  });

  it('removes chips with the button and with Backspace, and Escape keeps a Modal open', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose} title="M">
        <MultiSelect label="Teams" options={OPTS} defaultValue={['a', 'b']} />
      </Modal>,
    );
    await user.click(screen.getByRole('button', { name: 'Remove Alpha' }));
    expect(screen.queryByRole('button', { name: 'Remove Alpha' })).not.toBeInTheDocument();
    const input = screen.getByRole('combobox', { name: 'Teams' });
    input.focus();
    await user.keyboard('{Backspace}');
    expect(screen.queryByRole('button', { name: 'Remove Bravo' })).not.toBeInTheDocument();
    await user.keyboard('{ArrowDown}{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('is controlled, shows errors, and hides remove buttons when disabled', () => {
    const { rerender } = render(<MultiSelect label="T" options={OPTS} value={['a']} error="Required" />);
    const input = screen.getByRole('combobox', { name: 'T' });
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(document.getElementById(input.getAttribute('aria-describedby')!)).toHaveTextContent('Required');
    rerender(<MultiSelect label="T" options={OPTS} value={['a']} disabled />);
    expect(screen.queryByRole('button', { name: 'Remove Alpha' })).not.toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'T' })).toBeDisabled();
  });
});

describe('ContextMenu', () => {
  const items = (fn: () => void) => [
    { label: 'Rename', onSelect: fn },
    { label: 'Archive', disabled: true, onSelect: vi.fn() },
    { label: 'Delete', danger: true, onSelect: vi.fn() },
  ];

  it('opens on right click, moves with arrows, selects and restores focus', async () => {
    const user = userEvent.setup();
    const onRename = vi.fn();
    render(<ContextMenu items={items(onRename)}>Area</ContextMenu>);
    const region = screen.getByText('Area');
    fireEvent.contextMenu(region, { clientX: 20, clientY: 20 });
    const menu = screen.getByRole('menu', { name: 'Context menu' });
    expect(menu).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'Rename' })).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toHaveFocus();
    await user.keyboard('{Home}{Enter}');
    expect(onRename).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(region).toHaveFocus();
  });

  it('ignores disabled items, closes on Escape and outside click, and opens from the keyboard', async () => {
    const user = userEvent.setup();
    const list = items(vi.fn());
    render(
      <div>
        <button>outside</button>
        <ContextMenu items={list}>Area</ContextMenu>
      </div>,
    );
    const region = screen.getByText('Area');
    region.focus();
    await user.keyboard('{Shift>}{F10}{/Shift}');
    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'Archive' })).toHaveAttribute('aria-disabled', 'true');
    await user.click(screen.getByRole('menuitem', { name: 'Archive' }));
    expect(list[1].onSelect).not.toHaveBeenCalled();
    expect(screen.getByRole('menu')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    fireEvent.contextMenu(region, { clientX: 5, clientY: 5 });
    fireEvent.mouseDown(screen.getByText('outside'));
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });
});
