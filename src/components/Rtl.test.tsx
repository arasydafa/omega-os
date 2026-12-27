import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { isRtl } from '../direction.js';
import { Carousel } from './Carousel.js';
import { DatePicker } from './DatePicker.js';
import { Rating } from './Rating.js';
import { ResizablePanels } from './ResizablePanels.js';
import { SegmentedControl } from './SegmentedControl.js';
import { Tabs } from './Tabs.js';
import { TreeView } from './TreeView.js';

const rtl = (ui: React.ReactElement) => render(<div dir="rtl">{ui}</div>);

afterEach(() => document.documentElement.removeAttribute('dir'));

describe('isRtl', () => {
  it('reads the nearest dir, then the document', () => {
    const { container } = render(
      <div dir="rtl">
        <p id="a" />
        <div dir="ltr">
          <p id="b" />
        </div>
      </div>,
    );
    expect(isRtl(container.querySelector('#a'))).toBe(true);
    expect(isRtl(container.querySelector('#b'))).toBe(false);
    document.documentElement.setAttribute('dir', 'rtl');
    expect(isRtl(document.body)).toBe(true);
    expect(isRtl(null)).toBe(true);
    document.documentElement.setAttribute('dir', 'ltr');
    expect(isRtl(null)).toBe(false);
  });
});

describe('arrow keys mirror under dir="rtl"', () => {
  it('Tabs: ArrowLeft goes to the next tab', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const tabs = [{ id: 'a', label: 'One' }, { id: 'b', label: 'Two' }, { id: 'c', label: 'Three' }];
    rtl(<Tabs tabs={tabs} defaultValue="a" onChange={onChange} />);
    screen.getByRole('tab', { name: 'One' }).focus();
    await user.keyboard('{ArrowRight}'); // backwards in rtl: wraps to the last tab
    expect(onChange).toHaveBeenLastCalledWith('c');
    await user.keyboard('{ArrowLeft}'); // forwards in rtl: from the last tab, wraps to the first
    expect(onChange).toHaveBeenLastCalledWith('a');
    await user.keyboard('{ArrowLeft}');
    expect(onChange).toHaveBeenLastCalledWith('b');
  });

  it('SegmentedControl: ArrowLeft moves forward', async () => {
    const user = userEvent.setup();
    rtl(
      <SegmentedControl
        label="Pick"
        options={[{ value: 'a', label: 'One' }, { value: 'b', label: 'Two' }]}
        onChange={() => undefined}
      />,
    );
    screen.getByRole('radio', { name: 'One' }).focus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('radio', { name: 'Two' })).toHaveFocus();
  });

  it('Rating: ArrowLeft raises the value', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    rtl(<Rating defaultValue={2} onChange={onChange} />);
    screen.getByRole('radio', { name: '2 of 5' }).focus();
    await user.keyboard('{ArrowLeft}');
    expect(onChange).toHaveBeenLastCalledWith(3);
  });

  it('TreeView: ArrowLeft expands, ArrowRight collapses', async () => {
    const user = userEvent.setup();
    rtl(<TreeView nodes={[{ id: 's', label: 'src', children: [{ id: 'a', label: 'App.tsx' }] }]} />);
    const toggle = screen.getByRole('button', { name: 'Expand src' });
    toggle.focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.queryByText('App.tsx')).toBeNull();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByText('App.tsx')).toBeInTheDocument();
    await user.keyboard('{ArrowRight}');
    expect(screen.queryByText('App.tsx')).toBeNull();
  });

  it('DatePicker: left/right flip, up/down do not', async () => {
    const user = userEvent.setup();
    rtl(<DatePicker label="Due" locale="en-GB" defaultValue="2026-05-15" />);
    await user.click(screen.getByRole('textbox', { name: 'Due' }));
    screen.getByRole('gridcell', { name: '15 May 2026' }).focus();
    await user.keyboard('{ArrowLeft}');
    await waitFor(() => expect(screen.getByRole('gridcell', { name: '16 May 2026' })).toHaveFocus());
    await user.keyboard('{ArrowDown}');
    await waitFor(() => expect(screen.getByRole('gridcell', { name: '23 May 2026' })).toHaveFocus());
    await user.keyboard('{ArrowRight}');
    await waitFor(() => expect(screen.getByRole('gridcell', { name: '22 May 2026' })).toHaveFocus());
  });

  it('ResizablePanels: ArrowLeft grows the first panel and dragging left grows it', () => {
    const { container } = rtl(
      <ResizablePanels
        defaultSizes={[50, 50]}
        panels={[{ id: 'a', content: 'A' }, { id: 'b', content: 'B' }]}
      />,
    );
    const sep = screen.getByRole('separator');
    fireEvent.keyDown(sep, { key: 'ArrowLeft' });
    expect(sep).toHaveAttribute('aria-valuenow', '52');
    fireEvent.keyDown(sep, { key: 'ArrowRight' });
    expect(sep).toHaveAttribute('aria-valuenow', '50');
    const box = container.querySelector('[dir="rtl"] > div') as HTMLElement;
    Object.defineProperty(box, 'clientWidth', { value: 200 });
    (sep as HTMLElement).setPointerCapture = () => undefined;
    fireEvent.pointerDown(sep, { clientX: 100, pointerId: 1 });
    fireEvent(window, new MouseEvent('pointermove', { clientX: 70 }));
    expect(sep).toHaveAttribute('aria-valuenow', '65');
    fireEvent(window, new MouseEvent('pointerup'));
  });
});

describe('left-to-right is unchanged', () => {
  it('Tabs: ArrowRight still goes forward', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Tabs tabs={[{ id: 'a', label: 'One' }, { id: 'b', label: 'Two' }]} value="a" onChange={onChange} />);
    screen.getByRole('tab', { name: 'One' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(onChange).toHaveBeenCalledWith('b');
  });
});

describe('Carousel', () => {
  it('drives its slide offset from a variable, with an rtl variant', () => {
    const { container } = render(
      <Carousel>
        <p>One</p>
        <p>Two</p>
      </Carousel>,
    );
    const track = container.querySelector('[style*="--ot-slide"]') as HTMLElement;
    expect(track.style.getPropertyValue('--ot-slide')).toBe('0');
    expect(track.className).toContain('rtl:translate-x-[calc(var(--ot-slide)*100%)]');
    fireEvent.click(screen.getByRole('button', { name: /next slide/i }));
    expect(track.style.getPropertyValue('--ot-slide')).toBe('1');
  });
});

describe('picker inputs', () => {
  it('order their text by its own script, so a Latin date is not scrambled in rtl', () => {
    rtl(<DatePicker label="Due" locale="en-GB" defaultValue="2026-05-15" />);
    expect(screen.getByRole('textbox', { name: 'Due' }).className).toContain('[unicode-bidi:plaintext]');
  });
});

describe('axe in rtl', () => {
  it('has no violations for Tabs, Rating and DatePicker', async () => {
    const { container } = rtl(
      <>
        <Tabs tabs={[{ id: 'a', label: 'One' }, { id: 'b', label: 'Two' }]} defaultValue="a" />
        <Rating defaultValue={2} />
        <DatePicker label="Due" locale="en-GB" />
      </>,
    );
    const r = await axe.run(container, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
    expect(r.violations.map((v) => v.id)).toEqual([]);
  });
});
