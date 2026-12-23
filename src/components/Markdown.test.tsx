import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Markdown } from './Markdown.js';

describe('Markdown', () => {
  // Must run first: once the lazy chunk resolves it stays cached for the file.
  it('shows the source as plain text while the renderer loads', () => {
    render(<Markdown source="# Loading" />);
    expect(screen.getByText('# Loading')).toHaveAttribute('aria-busy', 'true');
  });

  it('renders headings, links, tables, and code in Omega styles', async () => {
    render(
      <Markdown
        source={`# Title

Read the [guide](https://example.com) and run \`npm test\`.

| A | B |
|---|---|
| 1 | 2 |

\`\`\`ts
const a = 1;
const b = 2;
\`\`\`
`}
      />,
    );
    expect(await screen.findByRole('heading', { name: 'Title' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'guide' })).toHaveAttribute('href', 'https://example.com');
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByText('npm test')).toBeInTheDocument();
    expect(screen.getByText('ts')).toBeInTheDocument();
  });
});
