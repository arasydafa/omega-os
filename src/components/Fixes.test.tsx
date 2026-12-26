import { describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Slider } from './Slider.js';
import { TreeView } from './TreeView.js';
import { Carousel } from './Carousel.js';
import { ToasterProvider, useToast } from './Toast.js';

describe('Slider', () => {
  it('moves on its own when uncontrolled', () => {
    const onChange = vi.fn();
    render(<Slider label="Volume" defaultValue={20} onChange={onChange} />);
    const input = screen.getByRole('slider', { name: 'Volume' }) as HTMLInputElement;
    expect(input.value).toBe('20');
    fireEvent.change(input, { target: { value: '70' } });
    expect(input.value).toBe('70');
    expect(onChange).toHaveBeenCalledWith(70);
  });

  it('stays put when controlled until the parent updates', () => {
    const onChange = vi.fn();
    const { rerender } = render(<Slider label="Vol" value={10} onChange={onChange} />);
    const input = screen.getByRole('slider', { name: 'Vol' }) as HTMLInputElement;
    fireEvent.change(input, { target: { value: '40' } });
    expect(onChange).toHaveBeenCalledWith(40);
    expect(input.value).toBe('10');
    rerender(<Slider label="Vol" value={40} onChange={onChange} />);
    expect(input.value).toBe('40');
  });
});

describe('TreeView keyboard', () => {
  it('moves focus with Down, Up, Home and End', async () => {
    const user = userEvent.setup();
    render(
      <TreeView
        defaultExpanded={['a']}
        nodes={[
          { id: 'a', label: 'Alpha', children: [{ id: 'a1', label: 'Child' }] },
          { id: 'b', label: 'Beta' },
        ]}
      />,
    );
    const rows = ['Alpha', 'Child', 'Beta'].map((n) => screen.getByRole('button', { name: n }));
    rows[0]!.focus();
    await user.keyboard('{ArrowDown}');
    expect(rows[1]).toHaveFocus();
    await user.keyboard('{End}');
    expect(rows[2]).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(rows[1]).toHaveFocus();
    await user.keyboard('{Home}');
    expect(rows[0]).toHaveFocus();
  });
});

describe('Carousel', () => {
  it('is a labeled region', () => {
    render(
      <Carousel label="Gallery">
        <div>One</div>
        <div>Two</div>
      </Carousel>,
    );
    expect(screen.getByRole('region', { name: 'Gallery' })).toBeInTheDocument();
  });
});

describe('Toast timers', () => {
  function Fire({ n }: { n: number }) {
    const toast = useToast();
    return (
      <>
        <button type="button" onClick={() => toast.show('info', `Toast ${n}`, { duration: 1000 })}>
          Fire
        </button>
        <button type="button" onClick={() => toast.show('info', 'Stays put', { duration: 0 })}>
          Sticky
        </button>
      </>
    );
  }

  it('a later toast does not restart an earlier timer', () => {
    vi.useFakeTimers();
    try {
      render(
        <ToasterProvider>
          <Fire n={1} />
        </ToasterProvider>,
      );
      fireEvent.click(screen.getByRole('button', { name: 'Fire' }));
      act(() => {
        vi.advanceTimersByTime(800);
      });
      fireEvent.click(screen.getByRole('button', { name: 'Fire' }));
      act(() => {
        vi.advanceTimersByTime(400); // first toast is now 1200ms old
      });
      expect(screen.getAllByText('Toast 1')).toHaveLength(1); // first gone, second still there
    } finally {
      vi.useRealTimers();
    }
  });

  it('duration 0 keeps the toast until closed', () => {
    vi.useFakeTimers();
    try {
      render(
        <ToasterProvider>
          <Fire n={1} />
        </ToasterProvider>,
      );
      fireEvent.click(screen.getByRole('button', { name: 'Sticky' }));
      act(() => {
        vi.advanceTimersByTime(60000);
      });
      expect(screen.getByText('Stays put')).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
      act(() => {
        vi.advanceTimersByTime(300);
      });
      expect(screen.queryByText('Stays put')).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });
});
