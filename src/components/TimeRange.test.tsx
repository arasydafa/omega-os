import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { within as scoped } from '@testing-library/react';
import { DateRangePicker } from './DateRangePicker.js';
import { TimePicker } from './TimePicker.js';

describe('DateRangePicker', () => {
  it('picks a start then an end, highlights between, and closes', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DateRangePicker label="Period" locale="en-GB" defaultValue={{ start: '2026-03-01', end: null }} onChange={onChange} />);
    await user.click(screen.getByRole('textbox', { name: 'Period' }));
    expect(screen.getByText('Pick the last day.')).toBeInTheDocument();
    await user.click(screen.getByRole('gridcell', { name: '5 March 2026' }));
    expect(onChange).toHaveBeenLastCalledWith({ start: '2026-03-01', end: '2026-03-05' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Period' })).toHaveValue('1 Mar 2026 – 5 Mar 2026');
  });

  it('swaps reversed picks, marks days in between, and clears', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DateRangePicker label="P" locale="en-GB" onChange={onChange} />);
    await user.click(screen.getByRole('textbox', { name: 'P' }));
    await user.click(screen.getByRole('gridcell', { name: /20 .* 2026/ }));
    expect(onChange).toHaveBeenLastCalledWith({ start: expect.stringMatching(/-20$/), end: null });
    await user.click(screen.getByRole('gridcell', { name: /10 .* 2026/ }));
    const last = onChange.mock.calls[onChange.mock.calls.length - 1][0];
    expect(last.start! < last.end!).toBe(true);
    expect(last.start).toMatch(/-10$/);
    await user.click(screen.getByRole('textbox', { name: 'P' }));
    expect(screen.getByRole('gridcell', { name: /15 .* 2026/ })).toHaveAttribute('data-in-range', 'true');
    await user.click(screen.getByRole('button', { name: 'Clear range' }));
    expect(onChange).toHaveBeenLastCalledWith({ start: null, end: null });
  });

  it('respects min and max, moves by keyboard and closes on Escape', async () => {
    const user = userEvent.setup();
    render(<DateRangePicker label="P" locale="en-GB" defaultValue={{ start: '2026-03-10', end: '2026-03-12' }} min="2026-03-05" max="2026-03-20" />);
    await user.click(screen.getByRole('textbox', { name: 'P' }));
    expect(screen.getByRole('gridcell', { name: '4 March 2026' })).toBeDisabled();
    expect(screen.getByRole('gridcell', { name: '21 March 2026' })).toBeDisabled();
    screen.getByRole('gridcell', { name: '10 March 2026' }).focus();
    await user.keyboard('{ArrowRight}');
    await waitFor(() => expect(screen.getByRole('gridcell', { name: '11 March 2026' })).toHaveFocus());
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

describe('TimePicker', () => {
  it('picks an hour then a minute, as HH:mm', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<TimePicker label="Start" onChange={onChange} />);
    const field = screen.getByRole('textbox', { name: 'Start' });
    await user.click(field);
    await user.click(screen.getByRole('option', { name: '09' }));
    expect(onChange).not.toHaveBeenCalled();
    await user.click(screen.getByRole('option', { name: '30' }));
    expect(onChange).toHaveBeenLastCalledWith('09:30');
    expect(field).toHaveValue('09:30');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('keeps the minute when the hour changes, honours step and limits, and clears', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<TimePicker label="T" defaultValue="09:30" minuteStep={15} min="09:00" max="17:30" onChange={onChange} />);
    await user.click(screen.getByRole('textbox', { name: 'T' }));
    expect(within('Minute').map((o) => o.textContent)).toEqual(['00', '15', '30', '45']);
    expect(screen.getByRole('option', { name: '08' })).toBeDisabled();
    expect(screen.getByRole('option', { name: '18' })).toBeDisabled();
    await user.click(screen.getByRole('option', { name: '11' }));
    expect(onChange).toHaveBeenLastCalledWith('11:30');
    await user.click(screen.getByRole('button', { name: 'Clear time' }));
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it('moves with arrow keys inside a column and closes on Escape', async () => {
    const user = userEvent.setup();
    render(<TimePicker label="K" defaultValue="10:00" />);
    await user.click(screen.getByRole('textbox', { name: 'K' }));
    const hours = scoped(screen.getByRole('listbox', { name: 'Hour' }));
    hours.getByRole('option', { name: '10' }).focus();
    await user.keyboard('{ArrowDown}');
    expect(hours.getByRole('option', { name: '11' })).toHaveFocus();
    await user.keyboard('{End}');
    expect(hours.getByRole('option', { name: '23' })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

function within(name: string) {
  return Array.from(screen.getByRole('listbox', { name }).querySelectorAll('[role="option"]'));
}
