import { describe, expect, it } from 'vitest';
import type { ReactElement } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { Accordion } from './Accordion.js';
import { Alert } from './Alert.js';
import { Breadcrumbs } from './Breadcrumbs.js';
import { Button } from './Button.js';
import { Checkbox, Radio } from './Choice.js';
import { Combobox } from './Combobox.js';
import { ContextMenu } from './ContextMenu.js';
import { DatePicker } from './DatePicker.js';
import { DateRangePicker } from './DateRangePicker.js';
import { Drawer } from './Drawer.js';
import { Dropdown } from './Dropdown.js';
import { Input, Select, Textarea } from './Input.js';
import { Modal } from './Modal.js';
import { MultiSelect } from './MultiSelect.js';
import { NumberInput } from './NumberInput.js';
import { Pagination } from './Pagination.js';
import { Progress } from './Progress.js';
import { RadioGroup } from './RadioGroup.js';
import { SegmentedControl } from './SegmentedControl.js';
import { Slider } from './Slider.js';
import { Table } from './Table.js';
import { Tabs } from './Tabs.js';
import { TimePicker } from './TimePicker.js';

// jsdom cannot compute layout or colour, so those rules are off here. Colour
// contrast is covered by tokens-contrast.test.ts.
async function violations(container: Element) {
  const result = await axe.run(container, {
    rules: { 'color-contrast': { enabled: false }, region: { enabled: false } },
  });
  return result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`);
}

async function expectClean(ui: ReactElement) {
  const { container } = render(ui);
  expect(await violations(container)).toEqual([]);
}

describe('axe: static components', () => {
  it('form fields with labels, helper and error text', async () => {
    await expectClean(
      <form>
        <Input label="Name" helper="Your full name" />
        <Input label="Email" error="Required" />
        <Textarea label="Notes" />
        <Select label="Role">
          <option value="a">A</option>
        </Select>
        <Checkbox label="Agree" />
        <Radio name="r" label="One" />
        <NumberInput label="Seats" defaultValue={2} />
        <Slider label="Volume" defaultValue={30} />
      </form>,
    );
  });

  it('groups, tabs, pagination, breadcrumbs, progress, alert and buttons', async () => {
    await expectClean(
      <div>
        <RadioGroup
          label="Plan"
          name="plan"
          options={[
            { value: 'a', label: 'Free' },
            { value: 'b', label: 'Pro' },
          ]}
        />
        <SegmentedControl
          label="View"
          options={[
            { value: 'a', label: 'List' },
            { value: 'b', label: 'Grid' },
          ]}
          defaultValue="a"
        />
        <Tabs tabs={[{ id: 'a', label: 'One' }, { id: 'b', label: 'Two' }]} defaultValue="a" />
        <Pagination page={2} totalPages={5} onChange={() => {}} />
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Docs' }]} />
        <Progress value={40} label="Upload" />
        <Alert tone="danger" title="Oops">
          Something failed.
        </Alert>
        <Button>Save</Button>
        <Accordion items={[{ id: 'x', title: 'Section', content: 'Body', defaultOpen: true }]} />
      </div>,
    );
  });

  it('a table with sortable columns', async () => {
    await expectClean(
      <Table
        columns={[
          { key: 'n', header: 'Name', render: (r: { n: string }) => r.n, sortable: true },
        ]}
        rows={[{ n: 'A' }, { n: 'B' }]}
        keyOf={(r: { n: string }) => r.n}
      />,
    );
  });
});

describe('axe: overlays and pickers in their open state', () => {
  it('Modal and Drawer', async () => {
    render(
      <Modal open onClose={() => {}} title="Title">
        <Input label="Inside" />
      </Modal>,
    );
    expect(await violations(document.body)).toEqual([]);
  });

  it('Drawer', async () => {
    render(
      <Drawer open onClose={() => {}} title="Panel">
        <Input label="Inside" />
      </Drawer>,
    );
    expect(await violations(document.body)).toEqual([]);
  });

  it('Dropdown menu', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Dropdown trigger={<Button>Actions</Button>} label="Actions" items={[{ label: 'Edit' }, { label: 'Delete', danger: true }]} />,
    );
    await user.click(screen.getByRole('button', { name: 'Actions' }));
    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(await violations(container)).toEqual([]);
  });

  it('ContextMenu', async () => {
    const { container } = render(<ContextMenu items={[{ label: 'Rename' }, { label: 'Archive', disabled: true }]}>Area</ContextMenu>);
    fireEvent.contextMenu(screen.getByText('Area'), { clientX: 10, clientY: 10 });
    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(await violations(container)).toEqual([]);
  });

  it('Combobox and MultiSelect with the list open', async () => {
    const user = userEvent.setup();
    const opts = [
      { value: 'a', label: 'Alpha' },
      { value: 'b', label: 'Bravo' },
    ];
    const { container } = render(
      <div>
        <Combobox label="One" options={opts} />
        <MultiSelect label="Many" options={opts} defaultValue={['a']} />
      </div>,
    );
    await user.click(screen.getByRole('combobox', { name: 'One' }));
    expect(screen.getAllByRole('listbox')).toHaveLength(1);
    expect(await violations(container)).toEqual([]);
    await user.click(screen.getByRole('combobox', { name: 'Many' }));
    expect(screen.getAllByRole('listbox')).toHaveLength(1);
    expect(await violations(container)).toEqual([]);
  });

  it('DatePicker, DateRangePicker and TimePicker open', async () => {
    const user = userEvent.setup();
    for (const ui of [
      <DatePicker key="d" label="Date" locale="en-GB" />,
      <DateRangePicker key="r" label="Range" locale="en-GB" />,
      <TimePicker key="t" label="Time" defaultValue="09:00" />,
    ]) {
      const { container, unmount } = render(ui);
      await user.click(screen.getByRole('textbox'));
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(await violations(container)).toEqual([]);
      unmount();
    }
  });

  it('Combobox with no matches, and the DatePicker month and year views', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <div>
        <Combobox label="One" options={[{ value: 'a', label: 'Alpha' }]} />
        <DatePicker label="Date" locale="en-GB" />
      </div>,
    );
    await user.type(screen.getByRole('combobox', { name: 'One' }), 'zzz');
    expect(screen.getByText('No matches.')).toBeInTheDocument();
    expect(await violations(container)).toEqual([]);
    await user.click(screen.getByRole('textbox', { name: 'Date' }));
    await user.click(screen.getByRole('button', { name: 'Choose month' }));
    expect(screen.getByRole('group', { name: /Months of/ })).toBeInTheDocument();
    expect(await violations(container)).toEqual([]);
    await user.click(screen.getByRole('button', { name: 'Choose year' }));
    expect(screen.getByRole('group', { name: /Years/ })).toBeInTheDocument();
    expect(await violations(container)).toEqual([]);
  });
});
