import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { HoverCard } from './HoverCard.js';
import { VirtualList } from './VirtualList.js';

const clean = async (c: Element) =>
  (await axe.run(c, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } })).violations.map((v) => v.id);

afterEach(() => vi.useRealTimers());

describe('HoverCard', () => {
  const ui = (
    <HoverCard trigger={<a href="#a">@ada</a>}>
      <p>Ada Lovelace</p>
    </HoverCard>
  );

  it('opens after the delay on hover and closes after the close delay', () => {
    vi.useFakeTimers();
    render(ui);
    const link = screen.getByRole('link', { name: '@ada' });
    fireEvent.pointerEnter(link.parentElement as Element, { pointerType: 'mouse' });
    expect(screen.queryByText('Ada Lovelace')).toBeNull();
    act(() => void vi.advanceTimersByTime(300));
    expect(screen.getByText('Ada Lovelace')).toBeInTheDocument();
    expect(link).toHaveAttribute('aria-describedby', screen.getByText('Ada Lovelace').parentElement?.id);
    fireEvent.pointerLeave(link.parentElement as Element);
    act(() => void vi.advanceTimersByTime(149));
    expect(screen.getByText('Ada Lovelace')).toBeInTheDocument();
    act(() => void vi.advanceTimersByTime(2));
    expect(screen.queryByText('Ada Lovelace')).toBeNull();
  });

  it('stays open while the pointer is on the card', () => {
    vi.useFakeTimers();
    render(ui);
    const root = screen.getByRole('link').parentElement as Element;
    fireEvent.pointerEnter(root, { pointerType: 'mouse' });
    act(() => void vi.advanceTimersByTime(300));
    fireEvent.pointerLeave(root);
    const card = screen.getByText('Ada Lovelace').parentElement as Element;
    fireEvent.pointerEnter(card);
    act(() => void vi.advanceTimersByTime(1000));
    expect(screen.getByText('Ada Lovelace')).toBeInTheDocument();
  });

  it('ignores touch, opens on focus and closes on Escape', () => {
    vi.useFakeTimers();
    render(ui);
    const link = screen.getByRole('link');
    fireEvent.pointerEnter(link.parentElement as Element, { pointerType: 'touch' });
    act(() => void vi.advanceTimersByTime(500));
    expect(screen.queryByText('Ada Lovelace')).toBeNull();
    fireEvent.focus(link);
    act(() => void vi.advanceTimersByTime(300));
    expect(screen.getByText('Ada Lovelace')).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByText('Ada Lovelace')).toBeNull();
  });

  it('has no axe violations while open', async () => {
    vi.useFakeTimers();
    render(ui);
    fireEvent.focus(screen.getByRole('link'));
    act(() => void vi.advanceTimersByTime(300));
    vi.useRealTimers();
    expect(await clean(document.body)).toEqual([]);
  });
});

describe('VirtualList', () => {
  const items = Array.from({ length: 1000 }, (_, i) => `Row ${i + 1}`);
  const list = (extra = {}) => (
    <VirtualList label="Rows" items={items} itemHeight={20} height={100} overscan={2} renderItem={(t) => t} {...extra} />
  );

  it('renders only the visible window with position info', () => {
    render(list());
    const rows = screen.getAllByRole('listitem');
    expect(rows.length).toBe(8); // 5 visible + 2 overscan + 1 boundary
    expect(rows[0]).toHaveTextContent('Row 1');
    expect(rows[0]).toHaveAttribute('aria-posinset', '1');
    expect(rows[0]).toHaveAttribute('aria-setsize', '1000');
  });

  it('moves the window when scrolled', () => {
    render(list());
    fireEvent.scroll(screen.getByRole('list'), { target: { scrollTop: 2000 } });
    const rows = screen.getAllByRole('listitem');
    expect(screen.queryByText('Row 1')).toBeNull();
    expect(screen.getByText('Row 101')).toBeInTheDocument();
    expect(rows.length).toBeLessThan(12);
  });

  it('handles an empty list and the end of the list', () => {
    const { rerender } = render(list({ items: [] }));
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
    rerender(list());
    fireEvent.scroll(screen.getByRole('list'), { target: { scrollTop: 999 * 20 } });
    expect(screen.getByText('Row 1000')).toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    const { container } = render(list());
    expect(await clean(container)).toEqual([]);
  });
});
