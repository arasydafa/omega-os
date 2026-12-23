import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Container, Stack } from './Layout.js';

describe('Stack', () => {
  it('stacks vertically with a 16px gap by default', () => {
    render(<Stack data-testid="s">x</Stack>);
    const el = screen.getByTestId('s');
    expect(el.tagName).toBe('DIV');
    expect(el).toHaveClass('flex', 'flex-col', 'gap-ot-4', 'items-stretch', 'justify-start');
    expect(el).not.toHaveClass('flex-wrap');
  });

  it('applies direction, gap, alignment, justification and wrap', () => {
    render(
      <Stack data-testid="s" direction="row" gap={2} align="center" justify="between" wrap className="extra">
        x
      </Stack>,
    );
    expect(screen.getByTestId('s')).toHaveClass('flex-row', 'gap-ot-2', 'items-center', 'justify-between', 'flex-wrap', 'extra');
  });

  it.each([
    [0, 'gap-0'],
    [1, 'gap-ot-1'],
    [3, 'gap-ot-3'],
    [6, 'gap-ot-6'],
    [8, 'gap-ot-8'],
  ] as const)('gap %i uses %s', (gap, cls) => {
    render(<Stack data-testid="s" gap={gap} />);
    expect(screen.getByTestId('s')).toHaveClass(cls);
  });

  it('renders the requested element and passes native attributes through', () => {
    render(
      <Stack as="ul" aria-label="Items">
        <li>One</li>
      </Stack>,
    );
    const list = screen.getByRole('list', { name: 'Items' });
    expect(list.tagName).toBe('UL');
  });
});

describe('Container', () => {
  it('centers with a large max width and responsive padding by default', () => {
    render(<Container data-testid="c">x</Container>);
    expect(screen.getByTestId('c')).toHaveClass('mx-auto', 'w-full', 'max-w-5xl', 'px-ot-4', 'md:px-ot-6');
  });

  it.each([
    ['sm', 'max-w-xl'],
    ['md', 'max-w-3xl'],
    ['lg', 'max-w-5xl'],
    ['xl', 'max-w-7xl'],
    ['full', 'max-w-none'],
  ] as const)('size %s uses %s', (size, cls) => {
    render(<Container data-testid="c" size={size} />);
    expect(screen.getByTestId('c')).toHaveClass(cls);
  });

  it('can drop its padding and render another element', () => {
    render(
      <Container as="main" padded={false} data-testid="c">
        x
      </Container>,
    );
    const el = screen.getByTestId('c');
    expect(el.tagName).toBe('MAIN');
    expect(el).not.toHaveClass('px-ot-4');
  });
});
