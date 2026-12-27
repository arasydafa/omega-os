import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { Navbar } from './Navbar.js';
import { Sidebar } from './Sidebar.js';
import { SubmenuBar } from './SubmenuBar.js';
import { TreeView } from './TreeView.js';

const clean = async (c: Element) =>
  (await axe.run(c, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } })).violations.map((v) => v.id);

describe('navigation items can be real links', () => {
  it('Navbar: href renders an anchor, items without href stay buttons, onClick gets the event', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn((e: { preventDefault: () => void }) => e.preventDefault());
    const { container } = render(
      <Navbar
        brand="Brand"
        links={[
          { label: 'Docs', href: '/docs', active: true, onClick },
          { label: 'Plain', onClick: () => undefined },
          { label: 'Menu', href: '/ignored', children: [{ label: 'Item', onSelect: () => undefined }] },
        ]}
      />,
    );
    const docs = screen.getByRole('link', { name: 'Docs' });
    expect(docs).toHaveAttribute('href', '/docs');
    expect(docs).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'Plain' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Menu/ })).toBeInTheDocument(); // a dropdown trigger wins over href
    await user.click(docs);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onClick.mock.calls[0]?.[0]).toHaveProperty('type', 'click');
    expect(await clean(container)).toEqual([]);
  });

  it('SubmenuBar: href renders an anchor and still calls onClick and onSelect', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onClick = vi.fn((e: { preventDefault: () => void }) => e.preventDefault());
    const { container } = render(
      <SubmenuBar
        onSelect={onSelect}
        links={[
          { id: 'a', label: 'Overview', href: '#overview', onClick },
          { id: 'b', label: 'Settings' },
        ]}
      />,
    );
    await user.click(screen.getByRole('link', { name: 'Overview' }));
    expect(onClick).toHaveBeenCalled();
    expect(onSelect).toHaveBeenCalledWith('a', expect.objectContaining({ id: 'a' }));
    expect(screen.getByRole('button', { name: 'Settings' })).toBeInTheDocument();
    expect(await clean(container)).toEqual([]);
  });

  it('Sidebar: leaf items and children with href are anchors; a parent with children stays a button', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const { container } = render(
      <Sidebar
        onSelect={onSelect}
        items={[
          { id: 'home', label: 'Home', href: '/', active: true },
          {
            id: 'docs',
            label: 'Docs',
            href: '/ignored',
            children: [{ id: 'start', label: 'Start', href: '/start' }, { id: 'api', label: 'API' }],
          },
        ]}
      />,
    );
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
    const parent = screen.getByRole('button', { name: 'Docs' });
    await user.click(parent);
    expect(screen.getByRole('link', { name: 'Start' })).toHaveAttribute('href', '/start');
    expect(screen.getByRole('button', { name: 'API' })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Start' }));
    expect(onSelect).toHaveBeenCalledWith('start', expect.objectContaining({ id: 'start' }));
    expect(await clean(container)).toEqual([]);
  });
});

describe('onSelect also receives the item', () => {
  it('Sidebar, SubmenuBar and TreeView pass the chosen item as the second argument', async () => {
    const user = userEvent.setup();
    const side = vi.fn();
    const sub = vi.fn();
    const tree = vi.fn();
    render(
      <>
        <Sidebar onSelect={side} items={[{ id: 'home', label: 'Home' }]} />
        <SubmenuBar onSelect={sub} links={[{ id: 'a', label: 'Overview' }]} />
        <TreeView onSelect={tree} nodes={[{ id: 'n', label: 'Node' }]} />
      </>,
    );
    await user.click(screen.getByRole('button', { name: 'Home' }));
    await user.click(screen.getByRole('button', { name: 'Overview' }));
    await user.click(screen.getByRole('button', { name: 'Node' }));
    expect(side).toHaveBeenCalledWith('home', expect.objectContaining({ id: 'home', label: 'Home' }));
    expect(sub).toHaveBeenCalledWith('a', expect.objectContaining({ id: 'a' }));
    expect(tree).toHaveBeenCalledWith('n', expect.objectContaining({ id: 'n' }));
  });
});
