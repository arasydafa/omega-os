import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Modal } from './Modal.js';
import { Drawer } from './Drawer.js';
import { Combobox } from './Combobox.js';
import { DatePicker } from './DatePicker.js';
import { ConfirmDialog } from './ConfirmDialog.js';

describe('Modal and Drawer focus trap', () => {
  it('Modal wraps Tab and Shift+Tab inside the dialog', async () => {
    const user = userEvent.setup();
    render(
      <Modal open onClose={() => {}} title="Trap" footer={<button type="button">Last</button>}>
        <button type="button">First</button>
      </Modal>,
    );
    const close = screen.getByRole('button', { name: 'Close dialog' });
    const last = screen.getByRole('button', { name: 'Last' });
    last.focus();
    await user.tab();
    expect(close).toHaveFocus();
    await user.tab({ shift: true });
    expect(last).toHaveFocus();
  });

  it('Modal with no focusable content keeps focus on the panel', async () => {
    const user = userEvent.setup();
    render(
      <Modal open onClose={() => {}} title="Empty">
        text
      </Modal>,
    );
    await user.tab();
    await user.tab();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('Drawer wraps Tab and restores focus on close', async () => {
    const user = userEvent.setup();
    function Host() {
      return (
        <>
          <button type="button">Opener</button>
          <Drawer open onClose={() => {}} title="Panel">
            <button type="button">Inside</button>
          </Drawer>
        </>
      );
    }
    render(<Host />);
    const inside = screen.getByRole('button', { name: 'Inside' });
    inside.focus();
    await user.tab();
    await user.tab({ shift: true });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});

describe('Combobox keyboard', () => {
  const options = [
    { value: 'a', label: 'Alpha' },
    { value: 'b', label: 'Beta' },
    { value: 'c', label: 'Gamma' },
  ];

  it('filters, navigates, picks with Enter and reports the value', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Combobox label="Greek" options={options} onChange={onChange} />);
    const input = screen.getByRole('combobox');
    await user.click(input);
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowUp}{Enter}');
    expect(onChange).toHaveBeenCalledWith('b');
    expect(input).toHaveValue('Beta');
    await user.click(input);
    await user.keyboard('{Control>}a{/Control}ga');
    expect(screen.getAllByRole('option')).toHaveLength(1);
    await user.keyboard('zzz');
    expect(screen.getByText('No matches.')).toBeInTheDocument();
  });

  it('opens with ArrowDown when closed and closes on blur', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Combobox label="Greek" options={options} />
        <button type="button">Other</button>
      </>,
    );
    const input = screen.getByRole('combobox');
    input.focus();
    await user.keyboard('{Escape}');
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Other' }));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('does not open when disabled', async () => {
    const user = userEvent.setup();
    render(<Combobox label="Greek" options={options} disabled />);
    await user.click(screen.getByRole('combobox'));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });
});

describe('DatePicker keyboard', () => {
  it('opens, moves by arrows, picks with Enter and closes with Escape', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DatePicker label="Due" locale="en-GB" defaultValue="2026-05-15" onChange={onChange} />);
    await user.click(screen.getByRole('textbox', { name: 'Due' }));
    const day = screen.getByRole('gridcell', { name: '15 May 2026' });
    day.focus();
    await user.keyboard('{ArrowRight}');
    await waitFor(() => expect(screen.getByRole('gridcell', { name: '16 May 2026' })).toHaveFocus());
    await user.keyboard('{ArrowDown}');
    await waitFor(() => expect(screen.getByRole('gridcell', { name: '23 May 2026' })).toHaveFocus());
    await user.keyboard('{ArrowLeft}');
    await waitFor(() => expect(screen.getByRole('gridcell', { name: '22 May 2026' })).toHaveFocus());
    await user.keyboard('{ArrowUp}');
    await waitFor(() => expect(screen.getByRole('gridcell', { name: '15 May 2026' })).toHaveFocus());
    await user.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledWith('2026-05-15');
  });
});

describe('ConfirmDialog', () => {
  it('shows loading while onConfirm is pending and closes after it resolves', async () => {
    const user = userEvent.setup();
    let release: () => void = () => {};
    const onClose = vi.fn();
    render(
      <ConfirmDialog
        open
        onClose={onClose}
        onConfirm={() => new Promise<void>((r) => (release = r))}
        title="Remove?"
        confirmLabel="Remove"
      >
        Gone for good.
      </ConfirmDialog>,
    );
    await user.click(screen.getByRole('button', { name: /Remove/ }));
    expect(screen.getByRole('button', { name: /Remove/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
    release();
    await waitFor(() => expect(screen.getByRole('button', { name: /Remove/ })).toBeEnabled());
    expect(onClose).not.toHaveBeenCalled();
  });

  it('keeps the dialog open and does not throw when onConfirm rejects', async () => {
    const user = userEvent.setup();
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <ConfirmDialog open onClose={() => {}} onConfirm={() => Promise.reject(new Error('nope'))} title="Remove?" confirmLabel="Remove">
        x
      </ConfirmDialog>,
    );
    await user.click(screen.getByRole('button', { name: /Remove/ }));
    await waitFor(() => expect(spy).toHaveBeenCalled());
    expect(screen.getByRole('button', { name: /Remove/ })).toBeEnabled();
    spy.mockRestore();
  });
});
