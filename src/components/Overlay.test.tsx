import { describe, expect, it, vi } from 'vitest';
import { useState } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Modal } from './Modal.js';
import { Drawer } from './Drawer.js';
import { Dropdown } from './Dropdown.js';
import { ConfirmDialog } from './ConfirmDialog.js';

describe('overlay stacking', () => {
  it('one Escape closes only the ConfirmDialog opened inside a Modal', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    function Host() {
      const [confirm, setConfirm] = useState(false);
      return (
        <Modal open onClose={onClose} title="Outer">
          <button type="button" onClick={() => setConfirm(true)}>
            Delete
          </button>
          <ConfirmDialog open={confirm} onClose={() => setConfirm(false)} onConfirm={() => {}} title="Sure?" tone="danger">
            Cannot be undone.
          </ConfirmDialog>
        </Modal>
      );
    }
    render(<Host />);
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    expect(screen.getByText('Sure?')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(onClose).not.toHaveBeenCalled();
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('Escape closes an open Dropdown before the Drawer around it', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <Drawer open onClose={onClose} title="Panel">
        <Dropdown trigger={<button type="button">Menu</button>} items={[{ label: 'One', onSelect: () => {} }]} />
      </Drawer>,
    );
    await user.click(screen.getByRole('button', { name: 'Menu' }));
    expect(screen.getByText('One')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(onClose).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByText('One')).not.toBeInTheDocument());
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('locks body scroll while a modal is open and restores it after', async () => {
    document.body.style.overflow = 'auto';
    const { rerender } = render(
      <Modal open onClose={() => {}} title="A">
        x
      </Modal>,
    );
    expect(document.body.style.overflow).toBe('hidden');
    rerender(
      <Modal open={false} onClose={() => {}} title="A">
        x
      </Modal>,
    );
    await waitFor(() => expect(document.body.style.overflow).toBe('auto'));
    document.body.style.overflow = '';
  });

  it('keeps the lock until the last of two nested overlays closes', () => {
    document.body.style.overflow = '';
    const { unmount } = render(
      <Modal open onClose={() => {}} title="A">
        <Drawer open onClose={() => {}} title="B">
          y
        </Drawer>
      </Modal>,
    );
    expect(document.body.style.overflow).toBe('hidden');
    unmount();
    expect(document.body.style.overflow).toBe('');
  });
});

describe('Dropdown keyboard and ARIA', () => {
  it('focuses the first item, walks with arrows and exposes aria state', async () => {
    const user = userEvent.setup();
    render(
      <Dropdown
        trigger={<button type="button">Menu</button>}
        items={[
          { label: 'One', onSelect: () => {} },
          { label: 'Two', onSelect: () => {} },
          { label: 'Three', onSelect: () => {} },
        ]}
      />,
    );
    const trigger = screen.getByRole('button', { name: 'Menu' });
    expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const items = screen.getAllByRole('menuitem');
    await waitFor(() => expect(items[0]).toHaveFocus());
    await user.keyboard('{ArrowDown}');
    expect(items[1]).toHaveFocus();
    await user.keyboard('{End}');
    expect(items[2]).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(items[0]).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(items[2]).toHaveFocus();
    await user.keyboard('{Enter}');
    await waitFor(() => expect(trigger).toHaveFocus());
  });
});
