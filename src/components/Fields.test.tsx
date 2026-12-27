import { describe, expect, it, vi } from 'vitest';
import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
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
import { NumberInput } from './NumberInput.js';
import { Switch } from './Choice.js';
import { MessagesProvider } from '../messages.js';
import { Pagination } from './Pagination.js';
import { Rating } from './Rating.js';
import { Slider } from './Slider.js';
import { Accordion } from './Accordion.js';
import { Drawer } from './Drawer.js';
import { Table } from './Table.js';
import { Field } from './Field.js';
import { TimePicker } from './TimePicker.js';
import { DateRangePicker } from './DateRangePicker.js';
import { DatePicker } from './DatePicker.js';
import { OtpInput } from './OtpInput.js';
import { MultiSelect } from './MultiSelect.js';
import { Alert } from './Alert.js';
import { Badge } from './Badge.js';
import { Card } from './Card.js';
import { Dropdown } from './Dropdown.js';
import { EmptyState } from './EmptyState.js';
import { Progress } from './Progress.js';
import { Tooltip } from './Tooltip.js';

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

describe('NumberInput', () => {
  it('steps with buttons and arrows, clamps on blur and reports null when emptied', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<NumberInput label="Qty" defaultValue={5} min={0} max={10} step={2} onChange={onChange} />);
    const input = screen.getByRole('spinbutton', { name: 'Qty' });
    await user.click(screen.getByRole('button', { name: 'Increase' }));
    expect(onChange).toHaveBeenLastCalledWith(7);
    input.focus();
    await user.keyboard('{ArrowUp}{ArrowUp}');
    expect(input).toHaveValue('10');
    expect(screen.getByRole('button', { name: 'Increase' })).toBeDisabled();
    await user.clear(input);
    await user.type(input, '99');
    await user.tab();
    expect(input).toHaveValue('10');
    await user.clear(input);
    await user.tab();
    expect(onChange).toHaveBeenLastCalledWith(null);
    await user.click(screen.getByRole('button', { name: 'Decrease' }));
    expect(onChange).toHaveBeenLastCalledWith(0);
  });

  it('ignores junk text, stays controlled and links helper text', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<NumberInput label="N" value={3} onChange={onChange} helper="Whole units." />);
    const input = screen.getByRole('spinbutton', { name: 'N' });
    await user.clear(input);
    await user.type(input, 'abc');
    await user.tab();
    expect(input).toHaveValue('3');
    await user.click(screen.getByRole('button', { name: 'Increase' }));
    expect(onChange).toHaveBeenLastCalledWith(4);
    expect(input).toHaveValue('3');
    expect(document.getElementById(input.getAttribute('aria-describedby')!)).toHaveTextContent('Whole units.');
  });
});

describe('API consistency additions', () => {
  it('Checkbox and Radio report the new state through onCheckedChange', async () => {
    const user = userEvent.setup();
    const onChecked = vi.fn();
    const onChange = vi.fn();
    render(
      <>
        <Checkbox label="Agree" onCheckedChange={onChecked} onChange={onChange} />
        <Radio label="Pick" name="r" onCheckedChange={onChecked} />
      </>,
    );
    await user.click(screen.getByRole('checkbox', { name: 'Agree' }));
    expect(onChecked).toHaveBeenLastCalledWith(true);
    expect(onChange).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole('checkbox', { name: 'Agree' }));
    expect(onChecked).toHaveBeenLastCalledWith(false);
    await user.click(screen.getByRole('radio', { name: 'Pick' }));
    expect(onChecked).toHaveBeenLastCalledWith(true);
  });

  it('Switch forwards its ref, attributes and aria-label, and posts through a hidden input', async () => {
    const user = userEvent.setup();
    const ref = { current: null as HTMLButtonElement | null };
    const { container } = render(
      <form>
        <Switch ref={ref} name="alerts" value="yes" aria-label="Alerts" data-testid="sw" id="alerts-switch" />
      </form>,
    );
    const sw = screen.getByRole('switch', { name: 'Alerts' });
    expect(ref.current).toBe(sw);
    expect(sw).toHaveAttribute('data-testid', 'sw');
    expect(sw).toHaveAttribute('id', 'alerts-switch');
    expect(new FormData(container.querySelector('form') as HTMLFormElement).get('alerts')).toBeNull();
    await user.click(sw);
    expect(new FormData(container.querySelector('form') as HTMLFormElement).get('alerts')).toBe('yes');
  });

  it('Slider forwards its ref and input attributes', () => {
    const ref = { current: null as HTMLInputElement | null };
    render(<Slider ref={ref} label="Volume" name="vol" data-testid="sl" />);
    expect(ref.current).toBe(screen.getByRole('slider', { name: 'Volume' }));
    expect(ref.current).toHaveAttribute('name', 'vol');
    expect(ref.current).toHaveAttribute('data-testid', 'sl');
  });

  it('default accessible names come from the messages provider', () => {
    render(
      <MessagesProvider messages={{ slider: 'Volumen', tabs: 'Pestañas', rating: 'Valoración', prev: 'Ant.', next: 'Sig.' }}>
        <Slider />
        <Tabs tabs={[{ id: 'a', label: 'A' }]} defaultValue="a" />
        <Rating />
        <Pagination page={2} totalPages={5} onChange={() => undefined} />
      </MessagesProvider>,
    );
    expect(screen.getByRole('slider', { name: 'Volumen' })).toBeInTheDocument();
    expect(screen.getByRole('tablist', { name: 'Pestañas' })).toBeInTheDocument();
    expect(screen.getByRole('radiogroup', { name: 'Valoración' })).toBeInTheDocument();
    expect(screen.getByText('Ant.')).toBeInTheDocument();
    expect(screen.getByText('Sig.')).toBeInTheDocument();
  });
});

describe('vocabulary additions', () => {
  it('Accordion can be controlled with value and defaultValue', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const items = [{ id: 'a', title: 'A', content: 'Body A' }, { id: 'b', title: 'B', content: 'Body B' }];
    const { rerender } = render(<Accordion items={items} value={['a']} onChange={onChange} />);
    const open = (name: string) => screen.getByRole('button', { name }).getAttribute('aria-expanded');
    expect(open('A')).toBe('true');
    await user.click(screen.getByRole('button', { name: 'B' }));
    expect(onChange).toHaveBeenLastCalledWith(['b']);
    expect([open('A'), open('B')]).toEqual(['true', 'false']); // stays as the parent says
    rerender(<Accordion items={items} value={['b']} onChange={onChange} />);
    expect([open('A'), open('B')]).toEqual(['false', 'true']);
    rerender(<Accordion key="u" items={items} defaultValue={['b']} />);
    expect(open('B')).toBe('true');
  });

  it('Table reports sorting and filtering through onSortChange and onFilterChange', async () => {
    const user = userEvent.setup();
    const sort = vi.fn();
    const filter = vi.fn();
    render(
      <Table
        columns={[{ key: 'name', header: 'Name', sortable: true }]}
        rows={[{ id: '1', name: 'x' }]}
        keyOf={(r) => r.id}
        filterable
        onSortChange={sort}
        onFilterChange={filter}
      />,
    );
    await user.click(screen.getByRole('button', { name: /Name/ }));
    expect(sort).toHaveBeenCalledWith('name', 'asc');
    await user.type(screen.getByRole('searchbox'), 'q');
    expect(filter).toHaveBeenLastCalledWith('q');
  });

  it('Drawer takes a size, a role and an initial focus target', () => {
    const ref = { current: null as HTMLButtonElement | null };
    render(
      <Drawer open onClose={() => undefined} title="T" size="lg" role="alertdialog" initialFocusRef={ref}>
        <button type="button" ref={(el) => void (ref.current = el)}>
          Safe
        </button>
      </Drawer>,
    );
    const dialog = screen.getByRole('alertdialog');
    expect(dialog.className).toContain('max-w-lg');
    expect(screen.getByRole('button', { name: 'Safe' })).toHaveFocus();
  });
});

describe('display components forward native attributes', () => {
  it('Card, Badge, Alert, EmptyState and Progress keep their own role and pass the rest through', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <>
        <Card id="c" data-testid="card" onClick={onClick}>
          Body
        </Card>
        <Badge aria-label="Beta feature" data-testid="badge">
          Beta
        </Badge>
        <Alert tone="info" id="a" data-testid="alert">
          Note
        </Alert>
        <EmptyState title="Nothing" id="e" data-testid="empty" />
        <Progress value={30} id="p" aria-describedby="hint" data-testid="progress" />
      </>,
    );
    await user.click(screen.getByTestId('card'));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('card')).toHaveAttribute('id', 'c');
    expect(screen.getByLabelText('Beta feature')).toBe(screen.getByTestId('badge'));
    // The components keep their own role: it is not an accepted prop, so it cannot be broken by accident.
    expect(screen.getByTestId('alert')).toHaveAttribute('role', 'alert');
    expect(screen.getByTestId('alert')).toHaveAttribute('id', 'a');
    expect(screen.getByTestId('empty')).toHaveAttribute('id', 'e');
    expect(screen.getByTestId('progress')).toHaveAttribute('id', 'p');
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('Dropdown and Tooltip take a className for their panel', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Dropdown trigger={<button type="button">Open</button>} items={[{ label: 'One', onSelect: () => undefined }]} className="my-menu" />
        <Tooltip content="Hint" delay={0} className="my-tip">
          <button type="button">Hover</button>
        </Tooltip>
      </>,
    );
    await user.click(screen.getByRole('button', { name: 'Open' }));
    expect(screen.getByRole('menu')).toHaveClass('my-menu');
    await user.hover(screen.getByRole('button', { name: 'Hover' }));
    expect(await screen.findByRole('tooltip')).toHaveClass('my-tip');
  });
});

describe('custom controls post through a plain form', () => {
  const values = (form: HTMLFormElement) => Array.from(new FormData(form).entries()).map(([k, v]) => `${k}=${String(v)}`);

  it('submits Combobox, MultiSelect, NumberInput, Rating, OtpInput and the pickers by name', () => {
    const { container } = render(
      <form>
        <Combobox label="Fruit" name="fruit" options={[{ value: 'a', label: 'Apple' }]} defaultValue="a" />
        <MultiSelect label="Tags" name="tags" options={[{ value: 'x', label: 'X' }, { value: 'y', label: 'Y' }]} defaultValue={['x', 'y']} />
        <NumberInput label="Qty" name="qty" defaultValue={3} />
        <Rating name="stars" defaultValue={4} />
        <OtpInput label="Code" name="code" length={4} defaultValue="12" />
        <DatePicker label="Day" name="day" defaultValue="2026-05-15" />
        <DateRangePicker label="Range" name="range" defaultValue={{ start: '2026-05-01', end: '2026-05-09' }} />
        <TimePicker label="At" name="at" defaultValue="14:30" />
      </form>,
    );
    expect(values(container.querySelector('form') as HTMLFormElement)).toEqual([
      'fruit=a',
      'tags=x',
      'tags=y',
      'qty=3',
      'stars=4',
      'code=12',
      'day=2026-05-15',
      'range-start=2026-05-01',
      'range-end=2026-05-09',
      'at=14:30',
    ]);
  });

  it('submits nothing for empty values and nothing without a name', () => {
    const { container } = render(
      <form>
        <Combobox label="Fruit" name="fruit" options={[{ value: 'a', label: 'Apple' }]} />
        <Rating name="stars" />
        <DatePicker label="Day" name="day" />
        <NumberInput label="Qty" />
        <Rating defaultValue={2} />
      </form>,
    );
    expect(values(container.querySelector('form') as HTMLFormElement)).toEqual([]);
  });
});

describe('composite controls forward attributes to their root', () => {
  it('passes id, data-* and aria-* through, and keeps its own role and handlers', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <>
        <Combobox label="Fruit" options={[{ value: 'a', label: 'Apple' }]} data-testid="combo" id="combo-root" />
        <MultiSelect label="Tags" options={[{ value: 'x', label: 'X' }]} data-testid="multi" />
        <NumberInput label="Qty" data-testid="num" />
        <Rating data-testid="rating" onChange={onChange} />
        <OtpInput label="Code" data-testid="otp" length={4} />
        <DatePicker label="Day" data-testid="day" />
        <DateRangePicker label="Range" data-testid="range" />
        <TimePicker label="At" data-testid="time" />
        <Tabs tabs={[{ id: 'a', label: 'A' }]} defaultValue="a" data-testid="tabs" />
        <Accordion items={[{ id: 'a', title: 'T', content: 'C' }]} data-testid="acc" />
      </>,
    );
    for (const id of ['combo', 'multi', 'num', 'rating', 'otp', 'day', 'range', 'time', 'tabs', 'acc']) {
      expect(container.querySelector(`[data-testid="${id}"]`), id).not.toBeNull();
    }
    expect(screen.getByTestId('combo')).not.toHaveAttribute('id'); // id belongs to the input
    expect(screen.getByTestId('rating')).toHaveAttribute('role', 'radiogroup');
    expect(screen.getByTestId('tabs')).toHaveAttribute('role', 'tablist');
    await user.click(screen.getByRole('radio', { name: '3 of 5' }));
    expect(onChange).toHaveBeenCalledWith(3);
  });
});

describe('composite controls: name and state go to the focusable element', () => {
  it('id, aria-describedby, aria-invalid and aria-required land on the input, not the wrapper', async () => {
    render(
      <>
        <Combobox label="Fruit" options={[]} id="f" aria-describedby="hint" aria-invalid data-testid="w1" />
        <MultiSelect label="Tags" options={[]} id="t" aria-required data-testid="w2" />
        <NumberInput label="Qty" id="q" aria-describedby="hint" data-testid="w3" />
        <DatePicker label="Day" id="d" aria-describedby="hint" aria-invalid data-testid="w4" />
        <DateRangePicker label="Range" id="r" data-testid="w5" />
        <TimePicker label="At" id="a" data-testid="w6" />
      </>,
    );
    const pairs: [string, string, string][] = [['w1', 'Fruit', 'f'], ['w2', 'Tags', 't'], ['w3', 'Qty', 'q'], ['w4', 'Day', 'd'], ['w5', 'Range', 'r'], ['w6', 'At', 'a']];
    for (const [wrapper, name, id] of pairs) {
      const control = screen.getByLabelText(name, { selector: 'input' });
      expect(control, name).toHaveAttribute('id', id); // the label points at it
      expect(screen.getByTestId(wrapper), name).not.toHaveAttribute('id');
      expect(screen.getByTestId(wrapper), name).not.toHaveAttribute('aria-describedby');
    }
    expect(screen.getByLabelText('Fruit', { selector: 'input' })).toHaveAttribute('aria-describedby', 'hint');
    expect(screen.getByLabelText('Fruit', { selector: 'input' })).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText('Tags', { selector: 'input' })).toHaveAttribute('aria-required', 'true');
    expect(screen.getByLabelText('Day', { selector: 'input' })).toHaveAttribute('aria-describedby', 'hint');
    // A wrapper div with aria-label or aria-describedby would be an axe violation; the controls must be clean.
    const r = await axe.run(document.body, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
    expect(r.violations.map((v) => v.id)).toEqual([]);
  });

  it('merges the consumer aria-describedby with the control\'s own message id', () => {
    render(<Combobox label="Fruit" options={[]} helper="Pick one" aria-describedby="extra" />);
    const ids = (screen.getByLabelText('Fruit', { selector: 'input' }).getAttribute('aria-describedby') ?? '').split(' ');
    expect(ids).toHaveLength(2);
    expect(ids[0]).toBe('extra');
  });

  it('an aria-label from the consumer beats the default name (Tabs, Rating, Slider-like groups)', () => {
    render(
      <>
        <Tabs tabs={[{ id: 'a', label: 'A' }]} defaultValue="a" aria-label="Sections" />
        <Rating aria-label="Quality" />
        <OtpInput label="Code" aria-label="One-time code" length={4} />
      </>,
    );
    expect(screen.getByRole('tablist', { name: 'Sections' })).toBeInTheDocument();
    expect(screen.getByRole('radiogroup', { name: 'Quality' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'One-time code' })).toBeInTheDocument();
  });

  it('keeps the consumer onBlur and the control\'s own blur handling', async () => {
    const user = userEvent.setup();
    const onBlur = vi.fn();
    render(
      <>
        <Combobox label="Fruit" options={[{ value: 'a', label: 'Apple' }]} onBlur={onBlur} />
        <button type="button">Elsewhere</button>
      </>,
    );
    await user.click(screen.getByLabelText('Fruit', { selector: 'input' }));
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Elsewhere' }));
    expect(onBlur).toHaveBeenCalled();
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('works inside Field: the label reaches the control', () => {
    render(<Field label="Due date">{(p) => <DatePicker label="Due" {...p} />}</Field>);
    expect(screen.getAllByLabelText('Due date', { selector: 'input' })).toHaveLength(1);
  });
});

describe('Combobox clearing and label types', () => {
  it('clearable reports null and the clear button disappears', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Combobox label="Fruit" clearable options={[{ value: 'a', label: 'Apple' }]} defaultValue="a" onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: 'Clear selection' }));
    expect(onChange).toHaveBeenLastCalledWith(null);
    expect(screen.queryByRole('button', { name: 'Clear selection' })).toBeNull();
    expect(screen.getByLabelText('Fruit', { selector: 'input' })).toHaveValue('');
  });

  it('not clearable by default, and a ReactNode label names the control', () => {
    render(
      <>
        <Combobox label="Plain" options={[]} defaultValue={null} />
        <DatePicker label={<span>Due <em>date</em></span>} />
        <Slider label={<span>Vol <b>ume</b></span>} />
        <OtpInput label={<span>Your <b>code</b></span>} length={4} />
      </>,
    );
    expect(screen.queryByRole('button', { name: 'Clear selection' })).toBeNull();
    expect(screen.getByRole('textbox', { name: 'Due date' })).toBeInTheDocument();
    expect(screen.getByRole('slider', { name: 'Vol ume' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Your code' })).toBeInTheDocument();
  });
});
