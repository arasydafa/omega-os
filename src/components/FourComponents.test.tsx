import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { Collapsible } from './Collapsible.js';
import { OtpInput } from './OtpInput.js';
import { Rating } from './Rating.js';
import { ToggleGroup } from './ToggleGroup.js';

const clean = async (c: Element) =>
  (await axe.run(c, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } })).violations.map((v) => v.id);

describe('Collapsible', () => {
  it('toggles its region and links the button to it', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { container } = render(
      <Collapsible title="Details" onOpenChange={onOpenChange}>
        Hidden text
      </Collapsible>,
    );
    const btn = screen.getByRole('button', { name: 'Details' });
    expect(btn).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('Hidden text')).not.toBeInTheDocument();
    await user.click(btn);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(screen.getByText('Hidden text').id).toBe(btn.getAttribute('aria-controls'));
    expect(await clean(container)).toEqual([]);
    await user.click(btn);
    expect(screen.queryByText('Hidden text')).not.toBeInTheDocument();
  });

  it('can be controlled and start open', () => {
    const { rerender } = render(<Collapsible title="T" open={false}>Body</Collapsible>);
    expect(screen.queryByText('Body')).not.toBeInTheDocument();
    rerender(<Collapsible title="T" open>Body</Collapsible>);
    expect(screen.getByText('Body')).toBeInTheDocument();
    render(<Collapsible title="U" defaultOpen>Open body</Collapsible>);
    expect(screen.getByText('Open body')).toBeInTheDocument();
  });
});

describe('ToggleGroup', () => {
  const opts = [
    { value: 'b', label: 'Bold' },
    { value: 'i', label: 'Italic' },
    { value: 'u', label: 'Underline', disabled: true },
  ];
  it('keeps independent pressed states and reports the set', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(<ToggleGroup label="Format" options={opts} onChange={onChange} />);
    expect(screen.getByRole('group', { name: 'Format' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Bold' }));
    await user.click(screen.getByRole('button', { name: 'Italic' }));
    expect(onChange).toHaveBeenLastCalledWith(['b', 'i']);
    expect(screen.getByRole('button', { name: 'Bold' })).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: 'Bold' }));
    expect(onChange).toHaveBeenLastCalledWith(['i']);
    expect(screen.getByRole('button', { name: 'Underline' })).toBeDisabled();
    expect(await clean(container)).toEqual([]);
  });
  it('is controlled and can be disabled as a whole', () => {
    const { rerender } = render(<ToggleGroup options={opts} value={['i']} />);
    expect(screen.getByRole('button', { name: 'Italic' })).toHaveAttribute('aria-pressed', 'true');
    rerender(<ToggleGroup options={opts} value={[]} disabled />);
    expect(screen.getByRole('button', { name: 'Bold' })).toBeDisabled();
  });
});

describe('Rating', () => {
  it('sets, changes and clears a rating, with one tab stop', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(<Rating label="Quality" onChange={onChange} />);
    const star = (n: number) => screen.getByRole('radio', { name: `${n} of 5` });
    expect(star(1)).toHaveAttribute('tabindex', '0');
    expect(star(2)).toHaveAttribute('tabindex', '-1');
    await user.click(star(4));
    expect(onChange).toHaveBeenLastCalledWith(4);
    expect(star(4)).toHaveAttribute('aria-checked', 'true');
    expect(star(4)).toHaveAttribute('tabindex', '0');
    await user.click(star(4));
    expect(onChange).toHaveBeenLastCalledWith(0);
    expect(await clean(container)).toEqual([]);
  });
  it('moves with arrow keys, and ignores input when read-only', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { rerender } = render(<Rating defaultValue={2} onChange={onChange} />);
    screen.getByRole('radio', { name: '2 of 5' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(onChange).toHaveBeenLastCalledWith(3);
    expect(screen.getByRole('radio', { name: '3 of 5' })).toHaveFocus();
    await user.keyboard('{End}');
    expect(onChange).toHaveBeenLastCalledWith(5);
    onChange.mockClear();
    rerender(<Rating value={3} readOnly onChange={onChange} />);
    await user.click(screen.getByRole('radio', { name: '5 of 5' }));
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('OtpInput', () => {
  it('advances, completes once, and supports Backspace and paste', async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    const onChange = vi.fn();
    const { container } = render(<OtpInput length={4} label="Code" onComplete={onComplete} onChange={onChange} />);
    const box = (n: number) => screen.getByRole('textbox', { name: `Digit ${n} of 4` });
    await user.click(box(1));
    await user.keyboard('12');
    expect(onChange).toHaveBeenLastCalledWith('12');
    expect(box(3)).toHaveFocus();
    await user.keyboard('x');
    expect(box(3)).toHaveValue('');
    await user.keyboard('{Backspace}');
    expect(box(2)).toHaveFocus();
    expect(box(2)).toHaveValue('');
    await user.keyboard('93');
    await user.keyboard('4');
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith('1934');
    expect(await clean(container)).toEqual([]);
  });
  it('fills from a paste, filtering non-digits', async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    render(<OtpInput length={6} onComplete={onComplete} />);
    await user.click(screen.getByRole('textbox', { name: 'Digit 1 of 6' }));
    await user.paste('12-34 56');
    expect(onComplete).toHaveBeenCalledWith('123456');
    expect(screen.getByRole('textbox', { name: 'Digit 6 of 6' })).toHaveValue('6');
  });
  it('shows an error and stays controlled', () => {
    render(<OtpInput length={3} value="12" error="Wrong code" />);
    expect(screen.getByRole('alert')).toHaveTextContent('Wrong code');
    expect(screen.getByRole('textbox', { name: 'Digit 3 of 3' })).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('textbox', { name: 'Digit 2 of 3' })).toHaveValue('2');
  });
});
