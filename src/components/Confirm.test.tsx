import { useState } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ConfirmDialog } from './ConfirmDialog.js';
import { Modal } from './Modal.js';
import { Popover } from './Popover.js';
import { Tag, TagInput } from './Tag.js';

describe('ConfirmDialog', () => {
  it('is an alertdialog that starts focus on Cancel, not Confirm', () => {
    render(
      <ConfirmDialog open onClose={() => {}} onConfirm={() => {}} title="Delete project" tone="danger" confirmLabel="Delete">
        This cannot be undone.
      </ConfirmDialog>,
    );
    expect(screen.getByRole('alertdialog', { name: 'Delete project' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Delete' })).toHaveClass('bg-maroon');
  });

  it('calls onConfirm and onClose from their buttons', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onClose = vi.fn();
    render(<ConfirmDialog open onClose={onClose} onConfirm={onConfirm} title="Publish" />);
    await user.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('shows loading and blocks dismissal while an async confirm runs', async () => {
    const user = userEvent.setup();
    let finish: () => void = () => {};
    const onConfirm = vi.fn(() => new Promise<void>((r) => (finish = r)));
    const onClose = vi.fn();
    render(<ConfirmDialog open onClose={onClose} onConfirm={onConfirm} title="Save" />);
    await user.click(screen.getByRole('button', { name: /Confirm/ }));
    expect(screen.getByRole('button', { name: /Confirm/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
    await user.keyboard('{Escape}');
    expect(onClose).not.toHaveBeenCalled();
    finish();
    await waitFor(() => expect(screen.getByRole('button', { name: /Confirm/ })).toBeEnabled());
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('Popover', () => {
  it('toggles from the trigger and wires aria attributes', async () => {
    const user = userEvent.setup();
    render(
      <Popover trigger={<button type="button">Filters</button>} label="Filter options">
        <p>Panel body</p>
      </Popover>,
    );
    const trigger = screen.getByRole('button', { name: 'Filters' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const panel = screen.getByRole('dialog', { name: 'Filter options' });
    expect(trigger).toHaveAttribute('aria-controls', panel.id);
    await user.click(trigger);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('closes on outside press and on Escape, returning focus to the trigger', async () => {
    const user = userEvent.setup();
    render(
      <>
        <button type="button">Outside</button>
        <Popover trigger={<button type="button">Open</button>}>
          <input aria-label="Inside" />
        </Popover>
      </>,
    );
    const trigger = screen.getByRole('button', { name: 'Open' });
    await user.click(trigger);
    await user.click(screen.getByLabelText('Inside'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Outside' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(trigger);
    await user.click(screen.getByLabelText('Inside'));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('keeps the trigger onClick and supports controlled mode', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <Popover trigger={<button type="button" onClick={onClick}>Go</button>} open={false} onOpenChange={onOpenChange}>
        x
      </Popover>,
    );
    await user.click(screen.getByRole('button', { name: 'Go' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

describe('Popover placement', () => {
  it('renders outside clipping ancestors', async () => {
    const user = userEvent.setup();
    render(
      <div data-testid="clip" style={{ overflow: 'hidden', height: 20 }}>
        <Popover trigger={<button type="button">Open</button>}>content</Popover>
      </div>,
    );
    await user.click(screen.getByRole('button', { name: 'Open' }));
    const panel = screen.getByRole('dialog');
    expect(screen.getByTestId('clip')).not.toContainElement(panel);
    expect(panel.parentElement).toBe(document.body);
    expect(panel.style.position).toBe('fixed');
  });

  it('flips above when there is no room below, and clamps inside the viewport', async () => {
    const user = userEvent.setup();
    const rect = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
      top: 700, bottom: 740, left: 5, right: 105, width: 100, height: 40, x: 5, y: 700, toJSON() {},
    } as DOMRect);
    const w = vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(200);
    const h = vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(100);
    try {
      render(<Popover trigger={<button type="button">Open</button>}>content</Popover>);
      await user.click(screen.getByRole('button', { name: 'Open' }));
      const panel = screen.getByRole('dialog');
      // jsdom viewport is 768 tall: below would end at 848, so it flips to 700 - 8 - 100.
      expect(panel.style.top).toBe('592px');
      // left 5 is inside the 8px edge margin, so it is clamped to 8.
      expect(panel.style.left).toBe('8px');
    } finally {
      rect.mockRestore();
      w.mockRestore();
      h.mockRestore();
    }
  });

  it('closes only the popover on Escape when used inside a Modal', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose} title="Edit">
        <Popover trigger={<button type="button">More</button>}>
          <input aria-label="Inside popover" />
        </Popover>
      </Modal>,
    );
    await user.click(screen.getByRole('button', { name: 'More' }));
    expect(screen.getAllByRole('dialog')).toHaveLength(2);
    await user.click(screen.getByLabelText('Inside popover'));
    await user.keyboard('{Escape}');
    expect(screen.queryByLabelText('Inside popover')).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('Tag', () => {
  it('renders a removable tag with a named remove button', async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    render(<Tag onRemove={onRemove}>design</Tag>);
    await user.click(screen.getByRole('button', { name: 'Remove design' }));
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it('has no button without onRemove and honours removeLabel', () => {
    const { rerender } = render(<Tag>plain</Tag>);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    rerender(
      <Tag onRemove={() => {}} removeLabel="Drop it">
        x
      </Tag>,
    );
    expect(screen.getByRole('button', { name: 'Drop it' })).toBeInTheDocument();
  });
});

describe('TagInput', () => {
  function Host({ initial = [] as string[], max }: { initial?: string[]; max?: number }) {
    const [tags, setTags] = useState(initial);
    return <TagInput label="Tags" value={tags} onChange={setTags} max={max} helper="Press Enter" />;
  }

  it('adds on Enter and comma, trims, and ignores empty and duplicate values', async () => {
    const user = userEvent.setup();
    render(<Host />);
    const input = screen.getByLabelText('Tags');
    await user.type(input, '  alpha {Enter}');
    await user.type(input, 'beta,');
    await user.type(input, 'alpha{Enter}');
    await user.type(input, '   {Enter}');
    expect(screen.getByText('alpha')).toBeInTheDocument();
    expect(screen.getByText('beta')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /^Remove / })).toHaveLength(2);
    expect(input).toHaveValue('');
  });

  it('removes the last tag on Backspace when empty, and any tag via its button', async () => {
    const user = userEvent.setup();
    render(<Host initial={['a', 'b', 'c']} />);
    const input = screen.getByLabelText('Tags');
    await user.click(input);
    await user.keyboard('{Backspace}');
    expect(screen.queryByText('c')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Remove a' }));
    expect(screen.queryByText('a')).not.toBeInTheDocument();
    expect(screen.getByText('b')).toBeInTheDocument();
  });

  it('splits pasted comma lists and respects max', async () => {
    const user = userEvent.setup();
    render(<Host max={3} />);
    await user.click(screen.getByLabelText('Tags'));
    await user.paste('one, two, two, three, four');
    expect(screen.getAllByRole('button', { name: /^Remove / })).toHaveLength(3);
    expect(screen.queryByText('four')).not.toBeInTheDocument();
  });

  it('commits a pending draft on blur and links helper and error text', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { rerender } = render(<TagInput value={[]} onChange={onChange} label="Tags" helper="Hint" />);
    const input = screen.getByLabelText('Tags');
    expect(input).toHaveAccessibleDescription('Hint');
    await user.type(input, 'draft');
    await user.tab();
    expect(onChange).toHaveBeenCalledWith(['draft']);
    rerender(<TagInput value={[]} onChange={onChange} label="Tags" error="Too few" />);
    expect(screen.getByLabelText('Tags')).toBeInvalid();
    expect(screen.getByRole('alert')).toHaveTextContent('Too few');
  });
});

describe('Popover visibility', () => {
  it('hides the panel when its trigger scrolls out of the viewport', async () => {
    const user = userEvent.setup();
    let top = 100;
    const rect = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
      () => ({ top, bottom: top + 40, left: 20, right: 120, width: 100, height: 40, x: 20, y: top, toJSON() {} }) as DOMRect,
    );
    try {
      render(<Popover trigger={<button type="button">Open</button>}>content</Popover>);
      await user.click(screen.getByRole('button', { name: 'Open' }));
      const panel = screen.getByRole('dialog');
      expect(panel.style.visibility).toBe('visible');
      top = -500;
      window.dispatchEvent(new Event('scroll'));
      expect(panel.style.visibility).toBe('hidden');
      top = 100;
      window.dispatchEvent(new Event('scroll'));
      expect(panel.style.visibility).toBe('visible');
    } finally {
      rect.mockRestore();
    }
  });
});
