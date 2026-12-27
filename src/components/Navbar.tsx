import type { MouseEvent, ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { Dropdown } from './Dropdown.js';
import type { DropdownItemDef } from './Dropdown.js';

export interface NavbarLink {
  label: ReactNode;
  active?: boolean;
  /** Renders a real link (middle-click, open in new tab, router-friendly). Ignored when `children` is set. */
  href?: string;
  /** Receives the click event, so a client router can call `preventDefault()` on a link. */
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  /** Leading icon (15px). Use lucide-react, never emoji. */
  icon?: ReactNode;
  /** Renders the link as a dropdown trigger. Up to three nested levels. */
  children?: DropdownItemDef[];
}

export interface NavbarProps {
  /** Logo + product name slot. */
  brand: ReactNode;
  links: NavbarLink[];
  /** Right-side actions, e.g. search + New buttons. */
  actions?: ReactNode;
  /** Accessible name of the links landmark. Defaults to "Primary". */
  navLabel?: string;
  className?: string;
}

export function Navbar({ brand, links, actions, navLabel = 'Primary', className = '' }: NavbarProps) {
  return (
    <div
      className={`flex flex-wrap items-center gap-x-4 gap-y-2 rounded-ot-md border border-ot-border bg-ot-bg px-3.5 py-2.5 font-sans ${className}`}
    >
      <div className="flex items-center gap-2">{brand}</div>
      <nav aria-label={navLabel} className="flex flex-wrap items-center gap-1 text-sm">
        {links.map((link, i) => {
          const Tag = (link.href && !link.children ? 'a' : 'button') as 'button';
          const btn = (
            <Tag
              {...(link.href && !link.children ? { href: link.href } : { type: 'button' as const })}
              onClick={link.children ? undefined : link.onClick}
              aria-current={link.active ? 'page' : undefined}
              className={`flex items-center gap-2 rounded-ot-sm px-3 py-1.5 transition-colors ${
                link.active
                  ? 'bg-navy-bg font-semibold text-navy-text'
                  : 'text-ot-muted hover:bg-ot-surface hover:text-ot-text'
              }`}
            >
              {link.icon}
              {link.label}
              {link.children ? <ChevronDown size={14} aria-hidden className="text-ot-muted" /> : null}
            </Tag>
          );
          return link.children ? (
            <Dropdown
              key={i}
              trigger={btn}
              items={link.children}
              label={typeof link.label === 'string' ? link.label : 'Menu'}
            />
          ) : (
            <span key={i} className="inline-flex">
              {btn}
            </span>
          );
        })}
      </nav>
      {actions ? <div className="ms-auto flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}
