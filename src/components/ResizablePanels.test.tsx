import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { ResizablePanels } from './ResizablePanels.js';

const panels = [
  { id: 'a', content: <p>Alpha</p>, minSize: 20 },
  { id: 'b', content: <p>Beta</p>, minSize: 20 },
  { id: 'c', content: <p>Gamma</p> },
];

describe('ResizablePanels', () => {
  it('renders handles as separators with values', () => {
    render(<ResizablePanels panels={panels} defaultSizes={[40, 40, 20]} />);
    const seps = screen.getAllByRole('separator');
    expect(seps).toHaveLength(2);
    expect(seps[0]).toHaveAttribute('aria-valuenow', '40');
    expect(seps[0]).toHaveAttribute('aria-valuemin', '20');
    expect(seps[0]).toHaveAttribute('aria-valuemax', '60');
    expect(seps[0]).toHaveAttribute('aria-orientation', 'vertical');
    expect(seps[0]).toHaveAccessibleName('Resize panels 1');
  });

  it('resizes with the keyboard and respects minimums', () => {
    const onSizesChange = vi.fn();
    render(<ResizablePanels panels={panels} defaultSizes={[40, 40, 20]} onSizesChange={onSizesChange} />);
    const sep = screen.getAllByRole('separator')[0] as HTMLElement;
    fireEvent.keyDown(sep, { key: 'ArrowRight' });
    expect(sep).toHaveAttribute('aria-valuenow', '42');
    expect(onSizesChange).toHaveBeenLastCalledWith([42, 38, 20]);
    fireEvent.keyDown(sep, { key: 'ArrowLeft', shiftKey: true });
    expect(sep).toHaveAttribute('aria-valuenow', '32');
    fireEvent.keyDown(sep, { key: 'Home' });
    expect(sep).toHaveAttribute('aria-valuenow', '20');
    fireEvent.keyDown(sep, { key: 'End' });
    expect(sep).toHaveAttribute('aria-valuenow', '60'); // second panel keeps its 20% minimum
  });

  it('uses up and down arrows when vertical', () => {
    render(<ResizablePanels direction="vertical" panels={panels.slice(0, 2)} defaultSizes={[50, 50]} />);
    const sep = screen.getByRole('separator');
    expect(sep).toHaveAttribute('aria-orientation', 'horizontal');
    fireEvent.keyDown(sep, { key: 'ArrowDown' });
    expect(sep).toHaveAttribute('aria-valuenow', '52');
    fireEvent.keyDown(sep, { key: 'ArrowRight' });
    expect(sep).toHaveAttribute('aria-valuenow', '52');
  });

  it('drags with the pointer', () => {
    const { container } = render(<ResizablePanels panels={panels.slice(0, 2)} defaultSizes={[50, 50]} />);
    const box = container.firstChild as HTMLElement;
    Object.defineProperty(box, 'clientWidth', { value: 200 });
    const sep = screen.getByRole('separator');
    (sep as HTMLElement).setPointerCapture = vi.fn();
    fireEvent.pointerDown(sep, { clientX: 100, pointerId: 1 });
    fireEvent(window, new MouseEvent('pointermove', { clientX: 130 }));
    expect(sep).toHaveAttribute('aria-valuenow', '65');
    fireEvent(window, new MouseEvent('pointerup'));
    fireEvent(window, new MouseEvent('pointermove', { clientX: 10 }));
    expect(sep).toHaveAttribute('aria-valuenow', '65');
  });

  it('has no axe violations', async () => {
    const { container } = render(<ResizablePanels panels={panels} handleLabel="Resize" />);
    const r = await axe.run(container, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
    expect(r.violations.map((v) => v.id)).toEqual([]);
  });
});
