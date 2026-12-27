import { describe, expect, it } from 'vitest';
import { useState } from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { SortableList } from './SortableList.js';
import type { SortableItem } from './SortableList.js';

const base: SortableItem[] = ['One', 'Two', 'Three'].map((n) => ({ id: n, label: n, content: <span>{n}</span> }));

function Harness() {
  const [items, setItems] = useState(base);
  return <SortableList label="Steps" items={items} onReorder={setItems} />;
}
const order = () => screen.getAllByRole('listitem').map((li) => li.textContent);

describe('SortableList', () => {
  it('renders items with labelled handles', () => {
    render(<Harness />);
    expect(order()).toEqual(['One', 'Two', 'Three']);
    expect(screen.getByRole('button', { name: 'Reorder Two' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('grabs, moves, keeps the grab across moves, and announces', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const handle = screen.getByRole('button', { name: 'Reorder One' });
    handle.focus();
    await user.keyboard(' ');
    expect(handle).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('One grabbed, position 1 of 3');
    await user.keyboard('{ArrowDown}');
    await waitFor(() => expect(order()).toEqual(['Two', 'One', 'Three']));
    await user.keyboard('{ArrowDown}');
    await waitFor(() => expect(order()).toEqual(['Two', 'Three', 'One']));
    expect(screen.getByRole('status')).toHaveTextContent('One moved to position 3 of 3');
    await user.keyboard('{ArrowDown}');
    expect(order()).toEqual(['Two', 'Three', 'One']);
    await user.keyboard(' ');
    expect(screen.getByRole('status')).toHaveTextContent('One dropped at position 3 of 3');
    expect(screen.getByRole('button', { name: 'Reorder One' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('does not move when not grabbed, and Escape restores the order', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const handle = screen.getByRole('button', { name: 'Reorder Two' });
    handle.focus();
    await user.keyboard('{ArrowUp}');
    expect(order()).toEqual(['One', 'Two', 'Three']);
    await user.keyboard(' {ArrowUp}');
    await waitFor(() => expect(order()).toEqual(['Two', 'One', 'Three']));
    await user.keyboard('{Escape}');
    await waitFor(() => expect(order()).toEqual(['One', 'Two', 'Three']));
    expect(screen.getByRole('status')).toHaveTextContent('Two returned to its original position');
  });

  it('reorders by dragging', () => {
    render(<Harness />);
    const rows = screen.getAllByRole('listitem');
    rows.forEach((r, i) => {
      r.getBoundingClientRect = () => ({ top: i * 40, height: 40, bottom: i * 40 + 40, left: 0, right: 100, width: 100, x: 0, y: i * 40, toJSON: () => ({}) });
    });
    const handle = screen.getByRole('button', { name: 'Reorder One' });
    handle.setPointerCapture = () => undefined;
    fireEvent.pointerDown(handle, { button: 0, pointerId: 1, clientY: 10 });
    act(() => void fireEvent(window, new MouseEvent('pointermove', { clientY: 100 })));
    expect(order()).toEqual(['Two', 'Three', 'One']);
    act(() => void fireEvent(window, new MouseEvent('pointerup')));
    expect(screen.getByRole('status')).toHaveTextContent('One dropped at position 3 of 3');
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
