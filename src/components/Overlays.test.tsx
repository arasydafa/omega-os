import { useState } from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Accordion } from './Accordion.js';
import { Drawer } from './Drawer.js';
import { Modal } from './Modal.js';
import { Tabs } from './Tabs.js';

afterEach(() => {
  vi.useRealTimers();
});

describe('Drawer behaviour', () => {
  it('closes on Escape and on backdrop press, not on panel press', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <Drawer open onClose={onClose} title="Details">
        <p>Body</p>
      </Drawer>,
    );
    await user.click(screen.getByText('Body'));
    expect(onClose).not.toHaveBeenCalled();
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
    const backdrop = screen.getByRole('dialog').parentElement as HTMLElement;
    await user.pointer({ target: backdrop, keys: '[MouseLeft]' });
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('traps Tab focus inside the panel in both directions', async () => {
    const user = userEvent.setup();
    render(
      <Drawer open onClose={() => {}} title="Trap" footer={<button type="button">Save</button>}>
        <input aria-label="Name" />
      </Drawer>,
    );
    const close = screen.getByRole('button', { name: 'Close dialog' });
    const save = screen.getByRole('button', { name: 'Save' });
    save.focus();
    await user.tab();
    expect(close).toHaveFocus();
    await user.tab({ shift: true });
    expect(save).toHaveFocus();
  });

  it('keeps the panel mounted for the exit animation, then unmounts', () => {
    vi.useFakeTimers();
    const { rerender } = render(
      <Drawer open onClose={() => {}} title="Exit">
        x
      </Drawer>,
    );
    rerender(
      <Drawer open={false} onClose={() => {}} title="Exit">
        x
      </Drawer>,
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(350);
    });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('restores focus to the opener once the exit animation finishes', async () => {
    const user = userEvent.setup();
    function Wrapper() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Open
          </button>
          <Drawer open={open} onClose={() => setOpen(false)} title="Focus">
            x
          </Drawer>
        </>
      );
    }
    render(<Wrapper />);
    const opener = screen.getByRole('button', { name: 'Open' });
    await user.click(opener);
    expect(screen.getByRole('dialog')).toHaveFocus();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument(), { timeout: 1000 });
    // Focus goes back in the passive-effect cleanup, which can land just after the dialog leaves the DOM.
    await waitFor(() => expect(opener).toHaveFocus());
  });
});

describe('Tabs keyboard', () => {
  const TABS = [
    { id: 'a', label: 'A' },
    { id: 'b', label: 'B' },
    { id: 'c', label: 'C', disabled: true },
    { id: 'd', label: 'D' },
  ];

  it('moves with arrows (wrapping, skipping disabled) and jumps with Home/End', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Tabs tabs={TABS} value="b" onChange={onChange} />);
    screen.getByRole('tab', { name: 'B' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(onChange).toHaveBeenLastCalledWith('d');
    // Controlled value stays 'b'; focus is now on D, so ArrowLeft skips disabled C and lands on B.
    await user.keyboard('{ArrowLeft}');
    expect(onChange).toHaveBeenLastCalledWith('b');
    await user.keyboard('{End}');
    expect(onChange).toHaveBeenLastCalledWith('d');
    await user.keyboard('{Home}');
    expect(onChange).toHaveBeenLastCalledWith('a');
  });
});

describe('Accordion keyboard', () => {
  const ITEMS = [
    { id: '1', title: 'One', content: 'first' },
    { id: '2', title: 'Two', content: 'second' },
    { id: '3', title: 'Three', content: 'third' },
  ];

  it('moves header focus with ArrowDown/ArrowUp and wraps', async () => {
    const user = userEvent.setup();
    render(<Accordion items={ITEMS} />);
    screen.getByRole('button', { name: /One/ }).focus();
    await user.keyboard('{ArrowUp}');
    expect(screen.getByRole('button', { name: /Three/ })).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('button', { name: /One/ })).toHaveFocus();
  });

  it('keeps one panel open in single mode and many in multiple mode', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { unmount } = render(<Accordion items={ITEMS} onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: /One/ }));
    await user.click(screen.getByRole('button', { name: /Two/ }));
    expect(onChange).toHaveBeenLastCalledWith(['2']);
    unmount();

    const onMulti = vi.fn();
    render(<Accordion items={ITEMS} mode="multiple" onChange={onMulti} />);
    await user.click(screen.getByRole('button', { name: /One/ }));
    await user.click(screen.getByRole('button', { name: /Two/ }));
    expect(onMulti).toHaveBeenLastCalledWith(['1', '2']);
  });
});

describe('focus stays put when the parent re-renders with a new onClose', () => {
  it.each([
    ['modal', Modal],
    ['drawer', Drawer],
  ] as const)('%s keeps focus on the active input', async (_name, Cmp) => {
    const user = userEvent.setup();
    const ui = () => (
      // A fresh inline onClose on every render, as most apps write it.
      <Cmp open onClose={() => {}} title="Form">
        <input aria-label="Name" />
      </Cmp>
    );
    const { rerender } = render(ui());
    const input = screen.getByLabelText('Name');
    await user.click(input);
    expect(input).toHaveFocus();
    rerender(ui());
    rerender(ui());
    expect(input).toHaveFocus();
  });
});
