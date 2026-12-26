import { describe, expect, it } from 'vitest';
import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from './Button.js';
import { Input, Select, Textarea } from './Input.js';
import { Checkbox, Radio } from './Choice.js';
import { Combobox } from './Combobox.js';
import { Modal } from './Modal.js';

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
