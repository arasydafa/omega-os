import { describe, expect, it, vi } from 'vitest';
import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from './Button.js';
import { Input, Select, Textarea } from './Input.js';
import { Checkbox, Radio } from './Choice.js';
import { Combobox } from './Combobox.js';
import { Modal } from './Modal.js';
import { Divider } from './Divider.js';
import { VisuallyHidden } from './VisuallyHidden.js';
import { RadioGroup } from './RadioGroup.js';
import { SegmentedControl } from './SegmentedControl.js';
import { Tabs } from './Tabs.js';
import { Switch } from './Choice.js';

describe('refs', () => {
  it('forwards refs to the DOM elements', () => {
    const b = createRef<HTMLButtonElement>();
    const i = createRef<HTMLInputElement>();
    const t = createRef<HTMLTextAreaElement>();
    const s = createRef<HTMLSelectElement>();
    const c = createRef<HTMLInputElement>();
    const r = createRef<HTMLInputElement>();
    render(
      <>
        <Button ref={b}>Go</Button>
        <Input ref={i} label="A" />
        <Textarea ref={t} label="B" />
        <Select ref={s} label="C">
          <option>x</option>
        </Select>
        <Checkbox ref={c} label="D" />
        <Radio ref={r} label="E" />
      </>,
    );
    expect(b.current?.tagName).toBe('BUTTON');
    expect(i.current?.tagName).toBe('INPUT');
    expect(t.current?.tagName).toBe('TEXTAREA');
    expect(s.current?.tagName).toBe('SELECT');
    expect(c.current?.type).toBe('checkbox');
    expect(r.current?.type).toBe('radio');
  });
});

describe('field descriptions', () => {
  it('links helper and error text to the control', () => {
    const { rerender } = render(<Input label="Email" helper="We never share it." />);
    const el = screen.getByLabelText('Email');
    const id = el.getAttribute('aria-describedby');
    expect(id).toBeTruthy();
    expect(document.getElementById(id!)).toHaveTextContent('We never share it.');
    rerender(<Input label="Email" helper="We never share it." error="Invalid email." />);
    expect(document.getElementById(el.getAttribute('aria-describedby')!)).toHaveTextContent('Invalid email.');
  });

  it('keeps a caller aria-describedby and works for Textarea and Select', () => {
    render(
      <>
        <Input label="A" helper="h" aria-describedby="extra" />
        <Textarea label="B" error="bad" />
        <Select label="C" helper="pick">
          <option>x</option>
        </Select>
      </>,
    );
    expect(screen.getByLabelText('A').getAttribute('aria-describedby')).toMatch(/^extra .+-msg$/);
    expect(screen.getByLabelText('B').getAttribute('aria-describedby')).toMatch(/-msg$/);
    expect(screen.getByLabelText('C').getAttribute('aria-describedby')).toMatch(/-msg$/);
  });

  it('adds no description when there is nothing to describe', () => {
    render(<Input label="Plain" />);
    expect(screen.getByLabelText('Plain')).not.toHaveAttribute('aria-describedby');
  });
});

describe('Combobox ARIA', () => {
  const options = [
    { value: 'a', label: 'Alpha' },
    { value: 'b', label: 'Beta' },
  ];

  it('points aria-controls and aria-activedescendant at the list', async () => {
    const user = userEvent.setup();
    render(<Combobox label="Letter" options={options} helper="Pick one" />);
    const input = screen.getByRole('combobox');
    await user.click(input);
    const list = screen.getByRole('listbox');
    expect(input).toHaveAttribute('aria-controls', list.id);
    const active = input.getAttribute('aria-activedescendant')!;
    expect(document.getElementById(active)).toHaveTextContent('Alpha');
    await user.keyboard('{ArrowDown}');
    expect(document.getElementById(input.getAttribute('aria-activedescendant')!)).toHaveTextContent('Beta');
    expect(document.getElementById(input.getAttribute('aria-describedby')!)).toHaveTextContent('Pick one');
  });

  it('Escape closes only the list inside a Modal', async () => {
    const user = userEvent.setup();
    let closed = 0;
    render(
      <Modal open onClose={() => (closed += 1)} title="Pick">
        <Combobox label="Letter" options={options} />
      </Modal>,
    );
    await user.click(screen.getByRole('combobox'));
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(closed).toBe(0);
    await user.keyboard('{Escape}');
    expect(closed).toBe(1);
  });
});

describe('new primitives', () => {
  it('Divider: plain rule, labeled and vertical separators', () => {
    const { container, rerender } = render(<Divider />);
    expect(container.querySelector('hr')).toBeInTheDocument();
    rerender(<Divider>or</Divider>);
    expect(screen.getByRole('separator')).toHaveTextContent('or');
    rerender(<Divider orientation="vertical" />);
    expect(screen.getByRole('separator')).toHaveAttribute('aria-orientation', 'vertical');
  });

  it('VisuallyHidden keeps text in the DOM with sr-only', () => {
    render(<VisuallyHidden as="p">Hidden note</VisuallyHidden>);
    expect(screen.getByText('Hidden note')).toHaveClass('sr-only');
  });

  it('RadioGroup: uncontrolled, controlled, disabled option and error wiring', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const options = [
      { value: 'a', label: 'Alpha' },
      { value: 'b', label: 'Beta' },
      { value: 'c', label: 'Gamma', disabled: true },
    ];
    const { rerender } = render(<RadioGroup label="Letters" options={options} defaultValue="a" onChange={onChange} />);
    expect(screen.getByRole('group', { name: 'Letters' })).toBeInTheDocument();
    expect(screen.getByLabelText('Alpha')).toBeChecked();
    await user.click(screen.getByLabelText('Beta'));
    expect(screen.getByLabelText('Beta')).toBeChecked();
    expect(onChange).toHaveBeenCalledWith('b');
    expect(screen.getByLabelText('Gamma')).toBeDisabled();
    rerender(<RadioGroup label="Letters" options={options} value="a" onChange={onChange} error="Required." />);
    await user.click(screen.getByLabelText('Beta'));
    expect(screen.getByLabelText('Alpha')).toBeChecked();
    const group = screen.getByRole('group', { name: 'Letters' });
    expect(document.getElementById(group.getAttribute('aria-describedby')!)).toHaveTextContent('Required.');
  });

  it('SegmentedControl: click, arrows skip disabled, controlled stays put', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const options = [
      { value: 'a', label: 'One' },
      { value: 'b', label: 'Two', disabled: true },
      { value: 'c', label: 'Three' },
    ];
    const { rerender } = render(<SegmentedControl label="Pick" options={options} onChange={onChange} />);
    const one = screen.getByRole('radio', { name: 'One' });
    expect(one).toHaveAttribute('aria-checked', 'true');
    one.focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: 'Three' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('radio', { name: 'Three' })).toHaveFocus();
    await user.keyboard('{Home}');
    expect(one).toHaveFocus();
    await user.keyboard('{End}');
    expect(onChange).toHaveBeenLastCalledWith('c');
    rerender(<SegmentedControl label="Pick" options={options} value="a" onChange={onChange} />);
    await user.click(screen.getByRole('radio', { name: 'Three' }));
    expect(screen.getByRole('radio', { name: 'One' })).toHaveAttribute('aria-checked', 'true');
  });

  it('Tabs and Switch work uncontrolled', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Tabs label="T" tabs={[{ id: 'x', label: 'X' }, { id: 'y', label: 'Y' }]} />
        <Switch label="Notify" defaultChecked />
      </>,
    );
    expect(screen.getByRole('tab', { name: 'X' })).toHaveAttribute('aria-selected', 'true');
    await user.click(screen.getByRole('tab', { name: 'Y' }));
    expect(screen.getByRole('tab', { name: 'Y' })).toHaveAttribute('aria-selected', 'true');
    const sw = screen.getByRole('switch', { name: 'Notify' });
    expect(sw).toHaveAttribute('aria-checked', 'true');
    await user.click(sw);
    expect(sw).toHaveAttribute('aria-checked', 'false');
  });
});
