import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ChartColumn,
  ChevronDown,
  Compass,
  FileText,
  Layers,
  LayoutGrid,
  Webhook,
  MousePointerClick,
  Palette,
  Rocket,
  Table2,
  TextCursorInput,
  Eye,
} from 'lucide-react';

interface NavItem {
  label: string;
  to: string;
}

interface NavGroup {
  label: string;
  icon: ReactNode;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Start',
    icon: <Rocket size={16} />,
    items: [
      { label: 'Home', to: '/' },
      { label: 'Getting started', to: '/getting-started' },
      { label: 'All components', to: '/components' },
      { label: 'Showcase', to: '/showcase' },
      { label: 'Playground', to: '/playground' },
      { label: 'API reference', to: '/api' },
      { label: 'Changelog', to: '/changelog' },
    ],
  },
  {
    label: 'Foundations',
    icon: <Palette size={16} />,
    items: [
      { label: 'Design principles', to: '/foundations/design-principles' },
      { label: 'Typography', to: '/foundations/typography' },
      { label: 'Colors', to: '/foundations/colors' },
      { label: 'Spacing', to: '/foundations/spacing' },
      { label: 'Radius', to: '/foundations/radius' },
      { label: 'Elevation', to: '/foundations/elevation' },
      { label: 'Motion', to: '/foundations/motion' },
      { label: 'Breakpoints', to: '/foundations/breakpoints' },
      { label: 'Icons', to: '/foundations/icons' },
      { label: 'Dark mode', to: '/foundations/dark-mode' },
      { label: 'Theme customization', to: '/foundations/theme-customization' },
      { label: 'Accessibility', to: '/foundations/accessibility' },
      { label: 'Localization', to: '/foundations/localization' },
    ],
  },
  {
    label: 'Actions',
    icon: <MousePointerClick size={16} />,
    items: [
      { label: 'Button', to: '/components/button' },
      { label: 'Badge', to: '/components/badge' },
      { label: 'Tag', to: '/components/tag' },
      { label: 'CopyButton', to: '/components/copy-button' },
    ],
  },
  {
    label: 'Data',
    icon: <Table2 size={16} />,
    items: [
      { label: 'Table', to: '/components/table' },
      { label: 'VirtualList', to: '/components/virtual-list' },
      { label: 'Pagination', to: '/components/pagination' },
      { label: 'EmptyState', to: '/components/empty-state' },
      { label: 'Skeleton', to: '/components/skeleton' },
    ],
  },
  {
    label: 'Overlays',
    icon: <Layers size={16} />,
    items: [
      { label: 'Modal', to: '/components/modal' },
      { label: 'Toast', to: '/components/toast' },
      { label: 'Dropdown', to: '/components/dropdown' },
      { label: 'ContextMenu', to: '/components/context-menu' },
      { label: 'Tooltip', to: '/components/tooltip' },
      { label: 'Popover', to: '/components/popover' },
      { label: 'HoverCard', to: '/components/hover-card' },
      { label: 'ConfirmDialog', to: '/components/confirm-dialog' },
      { label: 'Drawer', to: '/components/drawer' },
      { label: 'CommandPalette', to: '/components/command-palette' },
    ],
  },
  {
    label: 'Forms',
    icon: <TextCursorInput size={16} />,
    items: [
      { label: 'Input', to: '/components/input' },
      { label: 'Field', to: '/components/field' },
      { label: 'NumberInput', to: '/components/number-input' },
      { label: 'Select', to: '/components/select' },
      { label: 'Textarea', to: '/components/textarea' },
      { label: 'Checkbox', to: '/components/checkbox' },
      { label: 'Radio', to: '/components/radio' },
      { label: 'RadioGroup', to: '/components/radio-group' },
      { label: 'SegmentedControl', to: '/components/segmented-control' },
      { label: 'Switch', to: '/components/switch' },
      { label: 'ToggleGroup', to: '/components/toggle-group' },
      { label: 'Combobox', to: '/components/combobox' },
      { label: 'MultiSelect', to: '/components/multi-select' },
      { label: 'Slider', to: '/components/slider' },
      { label: 'Rating', to: '/components/rating' },
      { label: 'OtpInput', to: '/components/otp-input' },
      { label: 'DatePicker', to: '/components/date-picker' },
      { label: 'DateRangePicker', to: '/components/date-range-picker' },
      { label: 'TimePicker', to: '/components/time-picker' },
      { label: 'FileUpload', to: '/components/file-upload' },
    ],
  },
  {
    label: 'Navigation',
    icon: <Compass size={16} />,
    items: [
      { label: 'Navbar', to: '/components/navbar' },
      { label: 'Sidebar', to: '/components/sidebar' },
      { label: 'Breadcrumbs', to: '/components/breadcrumbs' },
      { label: 'Tabs', to: '/components/tabs' },
      { label: 'ResizablePanels', to: '/components/resizable-panels' },
      { label: 'SortableList', to: '/components/sortable-list' },
      { label: 'SortableBoard', to: '/components/sortable-board' },
      { label: 'SearchBar', to: '/components/search-bar' },
      { label: 'SubmenuBar', to: '/components/submenu-bar' },
      { label: 'Stepper', to: '/components/stepper' },
    ],
  },
  {
    label: 'Layout',
    icon: <LayoutGrid size={16} />,
    items: [
      { label: 'Stack', to: '/components/stack' },
      { label: 'Container', to: '/components/container' },
      { label: 'Divider', to: '/components/divider' },
      { label: 'VisuallyHidden', to: '/components/visually-hidden' },
    ],
  },
  {
    label: 'Hooks',
    icon: <Webhook size={16} />,
    items: [
      { label: 'useTheme', to: '/hooks/use-theme' },
      { label: 'useBreakpoint', to: '/hooks/use-breakpoint' },
    ],
  },
  {
    label: 'Content',
    icon: <FileText size={16} />,
    items: [
      { label: 'Card', to: '/components/card' },
      { label: 'Accordion', to: '/components/accordion' },
      { label: 'Collapsible', to: '/components/collapsible' },
      { label: 'Alert', to: '/components/alert' },
      { label: 'Kbd', to: '/components/kbd' },
      { label: 'Carousel', to: '/components/carousel' },
      { label: 'Timeline', to: '/components/timeline' },
      { label: 'TreeView', to: '/components/tree-view' },
      { label: 'Markdown', to: '/components/markdown' },
      { label: 'LogViewer', to: '/components/log-viewer' },
    ],
  },
  {
    label: 'Viewers',
    icon: <Eye size={16} />,
    items: [
      { label: 'FileViewer', to: '/components/file-viewer' },
      { label: 'CodeBlock', to: '/components/code-block' },
      { label: 'Image', to: '/components/image' },
      { label: 'Avatar', to: '/components/avatar' },
      { label: 'AvatarGroup', to: '/components/avatar-group' },
    ],
  },
  {
    label: 'Charts',
    icon: <ChartColumn size={16} />,
    items: [
      { label: 'Bar', to: '/components/charts/bar' },
      { label: 'Line', to: '/components/charts/line' },
      { label: 'Pie', to: '/components/charts/pie' },
      { label: 'Scatter', to: '/components/charts/scatter' },
      { label: 'Heatmap', to: '/components/heatmap' },
      { label: 'Treemap', to: '/components/charts/treemap' },
      { label: 'WordCloud', to: '/components/charts/wordcloud' },
      { label: 'GraphViewer', to: '/components/graph-viewer' },
      { label: 'Progress', to: '/components/progress' },
      { label: 'TimingBar', to: '/components/timing-bar' },
      { label: 'Spinner', to: '/components/spinner' },
    ],
  },
];

const STORAGE_KEY = 'omega-nav-open';
const DEFAULT_OPEN = ['Start', 'Foundations'];

function groupOf(pathname: string): string | undefined {
  return NAV_GROUPS.find((g) => g.items.some((i) => i.to === pathname))?.label;
}

function initialOpen(pathname: string): Set<string> {
  let saved: string[] = DEFAULT_OPEN;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) saved = (JSON.parse(raw) as unknown[]).filter((x): x is string => typeof x === 'string');
  } catch {
    // storage unavailable or corrupt: use the defaults
  }
  const open = new Set(saved);
  const active = groupOf(pathname);
  if (active) open.add(active);
  return open;
}

/**
 * Single-panel docs navigation. Groups fold, the group holding the current page
 * is always opened on navigation, and the fold state is remembered. Rendered
 * inside one bordered panel whose inner list scrolls.
 */
export function DocsNav({ onNavigate }: { onNavigate?: () => void }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const navRef = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(() => initialOpen(pathname));

  // Landing on a page (link, search, deep link) opens its group.
  useEffect(() => {
    const active = groupOf(pathname);
    if (active) setOpen((prev) => (prev.has(active) ? prev : new Set(prev).add(active)));
  }, [pathname]);

  const toggle = (label: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
      } catch {
        // not persisted; still works for this visit
      }
      return next;
    });

  // Keep the active item visible inside the scrolling panel. Moves only the panel,
  // never the window, so it does not fight the scroll-to-top on route change.
  // Waits a frame so a group opened by the effect above is already expanded.
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const el = navRef.current?.querySelector<HTMLElement>('[aria-current="page"]');
      const box = el?.closest<HTMLElement>('.overflow-y-auto');
      if (!el || !box) return;
      const b = box.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      if (r.top < b.top) box.scrollTop -= b.top - r.top + 8;
      else if (r.bottom > b.bottom) box.scrollTop += r.bottom - b.bottom + 8;
    });
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  const go = (to: string) => {
    onNavigate?.();
    navigate(to);
  };
  return (
    <nav ref={navRef} aria-label="Docs pages" className="grid content-start gap-1 font-sans text-sm">
      {NAV_GROUPS.map((group, i) => {
        const isOpen = open.has(group.label);
        const panelId = `nav-group-${group.label.toLowerCase()}`;
        const hasActive = group.items.some((item) => item.to === pathname);
        return (
          <div key={group.label} className={i === 0 ? '' : 'border-t border-ot-border pt-1.5'}>
            <button
              type="button"
              onClick={() => toggle(group.label)}
              aria-expanded={isOpen}
              aria-controls={panelId}
              className="group flex w-full items-center gap-2.5 rounded-ot-sm px-3 py-2 text-start font-bold text-ot-text transition-colors hover:bg-ot-surface"
            >
              <span className={hasActive ? 'text-navy-text' : 'text-ot-muted'}>{group.icon}</span>
              <span className="flex-1">{group.label}</span>
              <ChevronDown
                size={15}
                aria-hidden="true"
                className={`text-ot-muted transition-transform duration-150 ${isOpen ? '' : '-rotate-90'}`}
              />
            </button>
            <div id={panelId} hidden={!isOpen} className={`ms-[1.4rem] gap-0.5 border-s border-ot-border ps-2 ${isOpen ? 'grid' : 'hidden'}`}>
              {group.items.map((item) => {
                const active = pathname === item.to;
                return (
                  <button
                    key={item.to}
                    type="button"
                    onClick={() => go(item.to)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex w-full items-center rounded-ot-sm px-3 py-1.5 text-start transition-colors ${
                      active
                        ? 'bg-navy-bg font-semibold text-navy-text'
                        : 'text-ot-muted hover:bg-ot-surface hover:text-ot-text'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </nav>
  );
}
