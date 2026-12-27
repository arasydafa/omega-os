import { lazy, useEffect, type ComponentType } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { Button } from '@omega-os/ui';
import { Home } from 'lucide-react';
import { DocsLayout } from './layout.js';
import { Home as HomePage } from './pages/Home.js';
import { ComponentsIndex } from './pages/ComponentsIndex.js';

const Showcase = lazy(() => import('./pages/Showcase.js').then((m) => ({ default: m.Showcase })));

/** Route path -> page file (relative to ./pages, no extension). The page's named export matches the file name. */
const PAGE_ROUTES: ReadonlyArray<readonly [string, string]> = [
  ['getting-started', 'guide/GettingStartedPage'],
  ['playground', 'guide/PlaygroundPage'],
  ['api', 'guide/ApiReferencePage'],
  ['changelog', 'guide/ChangelogPage'],
  ['foundations/design-principles', 'foundations/DesignPrinciplesPage'],
  ['foundations/spacing', 'foundations/SpacingPage'],
  ['foundations/elevation', 'foundations/ElevationPage'],
  ['foundations/motion', 'foundations/MotionPage'],
  ['foundations/breakpoints', 'foundations/BreakpointsPage'],
  ['foundations/dark-mode', 'foundations/DarkModePage'],
  ['foundations/accessibility', 'foundations/AccessibilityPage'],
  ['foundations/localization', 'foundations/LocalizationPage'],
  ['foundations/theme-customization', 'foundations/ThemeCustomizationPage'],
  ['foundations/typography', 'foundations/TypographyPage'],
  ['foundations/colors', 'foundations/ColorsPage'],
  ['foundations/radius', 'foundations/RadiusPage'],
  ['foundations/icons', 'foundations/IconsPage'],
  ['components/stack', 'components/StackPage'],
  ['components/field', 'components/FieldPage'],
  ['components/collapsible', 'components/CollapsiblePage'],
  ['components/toggle-group', 'components/ToggleGroupPage'],
  ['components/rating', 'components/RatingPage'],
  ['components/otp-input', 'components/OtpInputPage'],
  ['components/number-input', 'components/NumberInputPage'],
  ['components/multi-select', 'components/MultiSelectPage'],
  ['components/context-menu', 'components/ContextMenuPage'],
  ['components/divider', 'components/DividerPage'],
  ['components/visually-hidden', 'components/VisuallyHiddenPage'],
  ['components/radio-group', 'components/RadioGroupPage'],
  ['components/segmented-control', 'components/SegmentedControlPage'],
  ['components/container', 'components/ContainerPage'],
  ['hooks/use-theme', 'hooks/UseThemePage'],
  ['hooks/use-breakpoint', 'hooks/UseBreakpointPage'],
  ['components/accordion', 'components/AccordionPage'],
  ['components/alert', 'components/AlertPage'],
  ['components/avatar', 'components/AvatarPage'],
  ['components/avatar-group', 'components/AvatarGroupPage'],
  ['components/badge', 'components/BadgePage'],
  ['components/button', 'components/ButtonPage'],
  ['components/card', 'components/CardPage'],
  ['components/checkbox', 'components/CheckboxPage'],
  ['components/radio', 'components/RadioPage'],
  ['components/switch', 'components/SwitchPage'],
  ['components/carousel', 'components/CarouselPage'],
  ['components/charts/bar', 'components/charts/BarPage'],
  ['components/charts/line', 'components/charts/LinePage'],
  ['components/charts/pie', 'components/charts/PiePage'],
  ['components/charts/scatter', 'components/charts/ScatterPage'],
  ['components/charts/treemap', 'components/charts/TreemapPage'],
  ['components/charts/wordcloud', 'components/charts/WordCloudPage'],
  ['components/code-block', 'components/CodeBlockPage'],
  ['components/combobox', 'components/ComboboxPage'],
  ['components/command-palette', 'components/CommandPalettePage'],
  ['components/copy-button', 'components/CopyButtonPage'],
  ['components/date-picker', 'components/DatePickerPage'],
  ['components/date-range-picker', 'components/DateRangePickerPage'],
  ['components/time-picker', 'components/TimePickerPage'],
  ['components/drawer', 'components/DrawerPage'],
  ['components/dropdown', 'components/DropdownPage'],
  ['components/empty-state', 'components/EmptyStatePage'],
  ['components/file-upload', 'components/FileUploadPage'],
  ['components/file-viewer', 'components/FileViewerPage'],
  ['components/graph-viewer', 'components/GraphViewerPage'],
  ['components/heatmap', 'components/HeatmapPage'],
  ['components/image', 'components/ImagePage'],
  ['components/input', 'components/InputPage'],
  ['components/select', 'components/SelectPage'],
  ['components/textarea', 'components/TextareaPage'],
  ['components/kbd', 'components/KbdPage'],
  ['components/log-viewer', 'components/LogViewerPage'],
  ['components/markdown', 'components/MarkdownPage'],
  ['components/modal', 'components/ModalPage'],
  ['components/navbar', 'components/NavbarPage'],
  ['components/pagination', 'components/PaginationPage'],
  ['components/progress', 'components/ProgressPage'],
  ['components/search-bar', 'components/SearchBarPage'],
  ['components/sidebar', 'components/SidebarPage'],
  ['components/breadcrumbs', 'components/BreadcrumbsPage'],
  ['components/skeleton', 'components/SkeletonPage'],
  ['components/slider', 'components/SliderPage'],
  ['components/spinner', 'components/SpinnerPage'],
  ['components/stepper', 'components/StepperPage'],
  ['components/submenu-bar', 'components/SubmenuBarPage'],
  ['components/table', 'components/TablePage'],
  ['components/tabs', 'components/TabsPage'],
  ['components/timeline', 'components/TimelinePage'],
  ['components/timing-bar', 'components/TimingBarPage'],
  ['components/toast', 'components/ToastPage'],
  ['components/confirm-dialog', 'components/ConfirmDialogPage'],
  ['components/popover', 'components/PopoverPage'],
  ['components/hover-card', 'components/HoverCardPage'],
  ['components/virtual-list', 'components/VirtualListPage'],
  ['components/resizable-panels', 'components/ResizablePanelsPage'],
  ['components/sortable-list', 'components/SortableListPage'],
  ['components/sortable-board', 'components/SortableBoardPage'],
  ['components/tag', 'components/TagPage'],
  ['components/tooltip', 'components/TooltipPage'],
  ['components/tree-view', 'components/TreeViewPage'],
];

// Vite turns each page into its own lazy chunk. A path in PAGE_ROUTES with no matching file throws when
// this module loads, so load every new route in the browser: tsc and vite build do not catch a typo here.
const PAGE_LOADERS = import.meta.glob<Record<string, ComponentType>>(['./pages/components/**/*Page.tsx', './pages/foundations/*Page.tsx', './pages/guide/*Page.tsx', './pages/hooks/*Page.tsx']);

const PAGES = PAGE_ROUTES.map(([path, file]) => {
  const load = PAGE_LOADERS[`./pages/${file}.tsx`];
  if (!load) throw new Error(`Missing docs page: ${file}`);
  const name = file.slice(file.lastIndexOf('/') + 1);
  return { path, Page: lazy(() => load().then((m) => ({ default: m[name] }))) };
});

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function NotFound() {
  return (
    <div className="mx-auto grid w-full max-w-2xl place-items-center gap-3 rounded-ot-lg border border-ot-border bg-ot-surface p-10 text-center">
      <p className="text-4xl font-extrabold tracking-tight">404</p>
      <p className="text-sm text-ot-muted">This docs page does not exist. Pick one from the sidebar.</p>
      <div className="flex flex-wrap justify-center gap-2.5">
        <Link to="/">
          <Button variant="secondary" icon={<Home size={16} />}>
            Home
          </Button>
        </Link>
        <Link to="/components">
          <Button>Components</Button>
        </Link>
      </div>
    </div>
  );
}

export function DemoRouter() {
  const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';
  return (
    <BrowserRouter basename={basename}>
      <ScrollToTop />
      <Routes>
        <Route element={<DocsLayout />}>
          <Route index element={<HomePage />} />
          <Route path="components" element={<ComponentsIndex />} />
          {PAGES.map(({ path, Page }) => (
            <Route key={path} path={path} element={<Page />} />
          ))}
          <Route path="showcase" element={<Showcase />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
