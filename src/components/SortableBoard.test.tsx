import { describe, expect, it } from 'vitest';
import { useState } from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { SortableBoard } from './SortableBoard.js';
import type { SortableColumn } from './SortableBoard.js';

const card = (n: string) => ({ id: n, label: n, content: <span>{n}</span> });
const start = (): SortableColumn[] => [
  { id: 'a', title: 'Todo', items: [card('One'), card('Two')] },
  { id: 'b', title: 'Doing', items: [card('Three')] },
  { id: 'c', title: 'Done', items: [] },
];

function Harness({ dir }: { dir?: 'rtl' }) {
  const [cols, setCols] = useState(start);
  return (
    <div dir={dir}>
      <SortableBoard label="Board" columns={cols} onChange={setCols} />
    </div>
  );
}
const layout = () =>
  screen.getAllByRole('list').map((ul) => `${ul.getAttribute('aria-label')}: ${Array.from(ul.querySelectorAll('li[data-item]')).map((l) => l.textContent).join(',')}`);

describe('SortableBoard', () => {
  it('renders columns with their cards and counts', () => {
    render(<Harness />);
    expect(layout()).toEqual(['Todo: One,Two', 'Doing: Three', 'Done: ']);
    expect(screen.getByRole('heading', { name: /Todo\s*2/ })).toBeInTheDocument();
    expect(screen.getByText('No items')).toBeInTheDocument();
  });

  it('moves inside a column and across columns with the keyboard, then announces', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    screen.getByRole('button', { name: 'Reorder One' }).focus();
    await user.keyboard(' {ArrowDown}');
    await waitFor(() => expect(layout()[0]).toBe('Todo: Two,One'));
    await user.keyboard('{ArrowRight}');
    await waitFor(() => expect(layout()).toEqual(['Todo: Two', 'Doing: Three,One', 'Done: ']));
    expect(screen.getByRole('status')).toHaveTextContent('One moved to Doing, position 2 of 2');
    await user.keyboard('{ArrowRight}{ArrowRight}');
    await waitFor(() => expect(layout()[2]).toBe('Done: One'));
    // The card keeps its index when it changes column (it was first in Done).
    await user.keyboard('{ArrowLeft}');
    await waitFor(() => expect(layout()[1]).toBe('Doing: One,Three'));
    await user.keyboard(' ');
    expect(screen.getByRole('status')).toHaveTextContent('One dropped in Doing at position 1 of 2');
  });

  it('Escape restores the original board, even after crossing columns', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    screen.getByRole('button', { name: 'Reorder Two' }).focus();
    await user.keyboard(' {ArrowRight}{ArrowRight}');
    await waitFor(() => expect(layout()[2]).toBe('Done: Two'));
    await user.keyboard('{Escape}');
    await waitFor(() => expect(layout()).toEqual(['Todo: One,Two', 'Doing: Three', 'Done: ']));
  });

  it('does nothing at the edges and when not grabbed', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const one = screen.getByRole('button', { name: 'Reorder One' });
    one.focus();
    await user.keyboard('{ArrowRight}');
    expect(layout()[0]).toBe('Todo: One,Two');
    await user.keyboard(' {ArrowLeft}{ArrowUp}');
    expect(layout()[0]).toBe('Todo: One,Two');
  });

  it('left and right follow the reading direction in rtl', async () => {
    const user = userEvent.setup();
    render(<Harness dir="rtl" />);
    screen.getByRole('button', { name: 'Reorder One' }).focus();
    await user.keyboard(' {ArrowLeft}');
    await waitFor(() => expect(layout()[1]).toBe('Doing: One,Three'));
    await user.keyboard('{ArrowRight}');
    await waitFor(() => expect(layout()[0]).toBe('Todo: One,Two'));
  });

  it('drags to another column and into an empty one', () => {
    render(<Harness />);
    const colEls = Array.from(document.querySelectorAll<HTMLElement>('[data-column]'));
    colEls.forEach((el, c) => {
      el.getBoundingClientRect = () => ({ left: c * 100, right: c * 100 + 90, top: 0, bottom: 300, width: 90, height: 300, x: c * 100, y: 0, toJSON: () => ({}) });
      el.querySelectorAll<HTMLElement>('[data-item]').forEach((li, i) => {
        li.getBoundingClientRect = () => ({ left: c * 100, right: c * 100 + 90, top: i * 40, bottom: i * 40 + 40, width: 90, height: 40, x: c * 100, y: i * 40, toJSON: () => ({}) });
      });
    });
    const handle = screen.getByRole('button', { name: 'Reorder One' });
    handle.setPointerCapture = () => undefined;
    fireEvent.pointerDown(handle, { button: 0, pointerId: 1 });
    // Over the Doing column, below its only card.
    act(() => void fireEvent(window, new MouseEvent('pointermove', { clientX: 130, clientY: 100 })));
    expect(layout()).toEqual(['Todo: Two', 'Doing: Three,One', 'Done: ']);
    // Over the empty Done column.
    act(() => void fireEvent(window, new MouseEvent('pointermove', { clientX: 250, clientY: 10 })));
    expect(layout()).toEqual(['Todo: Two', 'Doing: Three', 'Done: One']);
    act(() => void fireEvent(window, new MouseEvent('pointerup')));
    expect(screen.getByRole('status')).toHaveTextContent('One dropped in Done at position 1 of 1');
  });

  it('has no axe violations, idle or grabbed', async () => {
    const user = userEvent.setup();
    const { container } = render(<Harness />);
    const run = async () =>
      (await axe.run(container, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } })).violations.map((v) => v.id);
    expect(await run()).toEqual([]);
    screen.getByRole('button', { name: 'Reorder One' }).focus();
    await user.keyboard(' ');
    expect(await run()).toEqual([]);
  });
});
