import { describe, expect, it, vi } from 'vitest';
import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { Button } from './Button.js';

describe('Button as a link', () => {
  it('renders an anchor with the button styling when href is set', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button href="/docs" ref={ref}>Docs</Button>);
    const link = screen.getByRole('link', { name: 'Docs' });
    expect(link).toHaveAttribute('href', '/docs');
    expect(link.className).toContain('bg-navy');
    expect(ref.current).toBe(link); // the ref is the anchor in link mode
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('adds rel for _blank unless one is given, and passes the click event', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn((e: { preventDefault: () => void }) => e.preventDefault());
    render(
      <>
        <Button href="https://example.com" target="_blank" onClick={onClick}>Out</Button>
        <Button href="/x" target="_blank" rel="author">Own</Button>
      </>,
    );
    expect(screen.getByRole('link', { name: 'Out' })).toHaveAttribute('rel', 'noopener noreferrer');
    expect(screen.getByRole('link', { name: 'Own' })).toHaveAttribute('rel', 'author');
    await user.click(screen.getByRole('link', { name: 'Out' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('a disabled or loading link is inert and marked', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <>
        <Button href="/a" disabled onClick={onClick}>Off</Button>
        <Button href="/b" loading onClick={onClick}>Busy</Button>
      </>,
    );
    const off = screen.getByText('Off').closest('a') as HTMLAnchorElement;
    expect(off).not.toHaveAttribute('href');
    expect(off).toHaveAttribute('aria-disabled', 'true');
    expect(off).toHaveAttribute('tabindex', '-1');
    await user.click(off);
    await user.click(screen.getByText('Busy').closest('a') as HTMLElement);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('is unchanged without href, and has no axe violations as a link', async () => {
    const { container } = render(
      <>
        <Button>Plain</Button>
        <Button href="/ok">Link</Button>
      </>,
    );
    expect(screen.getByRole('button', { name: 'Plain' })).toHaveAttribute('type', 'button');
    const r = await axe.run(container, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
    expect(r.violations.map((v) => v.id)).toEqual([]);
  });
});
