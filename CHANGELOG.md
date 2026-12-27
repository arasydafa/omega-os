# Changelog

All notable changes to `@omega-os/ui` are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

## [2.0.0] - API consistency, real links, forms and attributes that reach the control

### Breaking
Migration guide with before and after: `docs/MIGRATION-2.md`.
- `Table`: `onSort` and `onFilter` are removed. Use `onSortChange` and `onFilterChange`.
- `Combobox.onChange` is `(value: string | null) => void`. New `clearable` shows a clear button that reports `null`.
- `label` on `Combobox`, `MultiSelect`, `DatePicker`, `DateRangePicker`, `TimePicker`, `OtpInput` and `Slider` is a `ReactNode`, not a `string` (Slider and OtpInput name the control with `aria-labelledby`).
- `onSelect` also receives the item as a second argument on `Sidebar`, `SubmenuBar`, `TreeView`, `GraphViewer`, `Treemap` and `WordCloud`. A handler that takes one argument still works; only an exact-argument assertion in a test breaks.

### Fixed
- Composite controls (`Combobox`, `MultiSelect`, `NumberInput`, `DatePicker`, `DateRangePicker`, `TimePicker`, `OtpInput`) send `id`, `aria-label`, `aria-labelledby`, `aria-describedby`, `aria-invalid` and `aria-required` to the focusable element instead of the wrapper, so `<label htmlFor>` and `Field` reach the control and axe stays clean. A consumer `aria-label` now beats the default name on `Tabs`, `Rating` and `OtpInput`, and a consumer `onBlur` no longer replaces the closing logic of `Combobox` and `MultiSelect`. (Attribute forwarding landed in the previous change, which put these on the wrapper.)

### Added
- `Button` renders a link when given `href` (with `target` and `rel`; `rel="noopener noreferrer"` is added for `_blank`). A disabled or loading link has no `href`, is `aria-disabled`, leaves the tab order and ignores clicks.
- `Combobox`, `MultiSelect`, `NumberInput`, `Rating`, `OtpInput`, the three pickers, `Tabs` and `Accordion` forward native attributes (`id`, `data-*`, `aria-*`, `style`, handlers) to their root element. Their own `role` and props are not overridable. (`data-*` was accepted by the types before but silently dropped.)
- `name` on `Combobox`, `MultiSelect`, `NumberInput`, `Rating`, `OtpInput`, `DatePicker`, `TimePicker` and `DateRangePicker` (`<name>-start` and `<name>-end`): the value goes into a plain `<form>` through hidden inputs, like a native control. Nothing is submitted without a name or for an empty value.
- `Card`, `Badge`, `Alert`, `EmptyState` and `Progress` forward native attributes (`id`, `data-*`, `aria-*`, handlers) to their root. `Alert` and `Progress` keep their own `role`. `Dropdown` and `Tooltip` take a `className`.
- `Navbar`, `Sidebar` and `SubmenuBar` items accept `href` and render a real link (middle-click, open in new tab, `aria-current`, router-friendly), and `onClick` now receives the click event so a client router can `preventDefault()`. Items without `href`, and parents with children, stay buttons.
- `Accordion`: `value` / `defaultValue` (open ids) for controlled and uncontrolled use.
- `Table`: `onSortChange` and `onFilterChange`; `onSort` and `onFilter` still work and are marked deprecated. `TableColumn.key` autocompletes the row's fields.
- `Drawer`: `size` (`sm`, `md`, `lg`), `initialFocusRef` and `role`, the same as `Modal`. `SegmentedControlSize` is exported.
- `Checkbox` and `Radio`: `onCheckedChange(checked)`, the same shape as `Switch`'s `onChange` (`onChange` still gets the event).
- `Switch`: forwards its ref and native button attributes (`id`, `aria-*`, `data-*`), and with `name` (and `value`) submits through a plain form. `Slider` forwards its ref and input attributes (`name`, `id`, `aria-*`).
- `Modal` and `Drawer`: `className` for the panel and `onOpenChange(false)`, the shape `Popover` and `Collapsible` already use.
- `Navbar`: `navLabel`. `SortDir` and `LineSeries` types are exported.
- `docs/API-REVIEW.md`: the open items of an independent API review, with a suggested path for each (several are breaking and need a decision).
- `e2e/mobile.spec.ts`: every docs route on a 375 px touch viewport must not scroll sideways (98 checks, in the existing `e2e` CI job).
- `examples/next-tailwind4` (Next.js 16 App Router + Tailwind 4) and `npm run check:next`, a CI job that builds it against the packed tarball, starts it, and checks the server-rendered HTML and the generated CSS.
- `SortableBoard`: cards in several columns, moved inside a column or to another by dragging or with the keyboard (Space to grab, Up/Down within a column, Left/Right between columns following the reading direction, Escape to cancel), with live announcements. New `MessagesProvider` keys: `boardGrabbed`, `boardMoved`, `boardDropped`, `boardEmpty`.
- Visual regression snapshots (`e2e/visual.spec.ts`): 16 docs pages in light and dark, compared in CI with Linux baselines. Intended changes are adopted from the images CI renders (`scripts/adopt-visual.sh`).
- `SortableList`: reorder a vertical list by dragging a handle or with the keyboard (Space to grab, arrows to move, Escape to cancel), with live-region announcements that can be translated through `MessagesProvider` (new keys `reorder`, `sortGrabbed`, `sortMoved`, `sortDropped`, `sortCancelled`).
- `ResizablePanels`: two or more panels split by handles that drag with the pointer and move with arrow keys, Shift+arrows, Home and End (separator role, min sizes, horizontal or vertical).
- `HoverCard`: a preview that opens on hover or focus with open and close delays, ignores touch, and closes on ESC.
- `VirtualList`: renders only the rows in view (fixed row height) with `aria-posinset`/`aria-setsize`, so very long lists stay fast and announced correctly.

### Changed
- Default accessible names go through `MessagesProvider`: new keys `tabs`, `rating`, `slider`, `copy`, `copied`, `confirm`, `cancel`, `removeTag`, `addTag`, `prev`, `next`. English output is unchanged. (`Spinner` and `Progress` stay server components, so translate their `label` with the prop.)
- AGENTS.md describes the radius and theme conventions the code actually uses.
- `Alert`, `Breadcrumbs` and `Pagination` are marked `'use client'`. Since the localization provider they call `useMessages()`, and a Next.js server page that rendered them failed to build. `npm run check:use-client` (in CI) fails when a component that calls hooks lacks the directive.
- `SortableList` restores keyboard focus right after React moves a row (layout effect instead of the next frame), so fast key repeat no longer drops keys.
- `VirtualList` supports rows of different heights: `itemHeight` can be a function, and `measure` measures rows as they render (ResizeObserver). Equal heights work as before.
- Date, range and time inputs use `unicode-bidi: plaintext`, so a formatted date reads correctly under `dir="rtl"` whatever the locale. The docs shell uses logical classes too (the "On this page" panel no longer overlaps the sidebar in RTL).
- Right-to-left support: under `dir="rtl"` (on `<html>` or any ancestor) layouts mirror, prev/next and disclosure chevrons flip, the Switch knob and Carousel move the right way, and the arrow keys of Tabs, SegmentedControl, Rating, TreeView, ResizablePanels and the date pickers follow the reading direction. Charts, code, file and log viewers and OTP digits stay left-to-right on purpose. Side props (Drawer `side`, Tooltip/Popover `position`, Table `align`) keep their physical meaning. Direction is read from the DOM when a key is pressed, so no provider is needed.
- Layout classes are now direction-aware (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `border-s`, `text-start` instead of left/right), the first step of right-to-left support. Left-to-right output is unchanged. `npm run check:rtl` (also in CI) fails on new physical direction classes. `Table` columns without `align` now use `text-start`.

## [1.4.0] - Tailwind 4, i18n, a11y in a real browser, 13 new components

### Added
- `npm run test:e2e` and a CI job (`e2e (axe)`): axe-core in a real browser on every docs route in light and dark (187 checks), which also fails on a blank production build.
- `@omega-os/ui/tokens.json`: the design tokens as `{ light, dark }` maps (generated from `tokens.css` at build time and checked by `verify`).
- `npm run check:size` and a CI step: gzip budgets for one component, three components and the whole library (about 0.7 kB, 3.1 kB and 36 kB today), which also proves tree-shaking.
- A deprecation policy in `docs/VERSIONING.md`.
- `Collapsible`, `ToggleGroup`, `Rating` and `OtpInput`, each with a docs page.
- `Field`: label, helper, error and `required` for any control, through a render prop; docs show it with react-hook-form and zod.
- `Table`: row selection (`selectable`, `selectedKeys`, `defaultSelectedKeys`, `onSelectionChange`, `rowLabel`) with a select-all box that follows the filter.
- `MessagesProvider`, `useMessages` and `defaultMessages`: translate the built-in labels that have no prop of their own (close and dismiss buttons, month and year navigation, number steppers, "No matches", carousel, pagination, logs and graph controls, and more). English stays the default and the output is unchanged without a provider. Docs: Foundations > Localization. Right-to-left layout and chart empty states are not covered yet.
- Tailwind 4 support: `@omega-os/ui/tailwind.css` (theme, `dark` variant on the `.dark` class, `z-ot-*` utilities, pointer cursor for buttons, and an `@source` for the library, so no `content` config is needed). Same class names as the Tailwind 3 preset, which is unchanged. Peer range is now `tailwindcss ^3.3.0 || ^4.0.0`.
- `npm run check:tailwind` and a CI job (`tailwind 4`): every class in `dist` must generate a rule in both Tailwind versions, and a Tailwind 4 consumer is built from the packed tarball.
- `Divider`, `VisuallyHidden`, `RadioGroup`, `SegmentedControl`, `NumberInput`, `MultiSelect`, `ContextMenu`, `DateRangePicker` and `TimePicker`, each with a docs page.
- `Tabs` (`defaultValue`) and `Switch` (`defaultChecked`) can now be used uncontrolled; `value`/`checked` and `onChange` are optional.

### Changed
- `Table`: a column without `render` now shows the row's value under its `key` (it used to render an empty cell).
- Switch knob uses `shadow-ot-sm`, the MultiSelect chip remove button `rounded-[2px]`, and the Modal, Drawer and CommandPalette backdrops `backdrop-blur-[4px]`, so they render the same in Tailwind 3 and 4 (`check:tailwind` now fails on names whose meaning changed in v4).
- Dev tooling updated (Vitest 5, jsdom 29, Vite 8 for the docs app); `npm audit` reports 0 vulnerabilities at the root and in the docs app.
- `ConfirmDialog`: a rejected `onConfirm` is logged and the dialog stays open instead of raising an unhandled rejection.
- `WordCloud` and `GraphViewer` ignore pointer-capture errors.

### Added
- `Button`, `Input`, `Textarea`, `Select`, `Checkbox` and `Radio` forward refs (works with react-hook-form `register` and focus management).
- Repo: CI job on React 18, CI job that installs the packed tarball, Dependabot, SECURITY, CONTRIBUTING, issue and PR templates, `engines`.

### Fixed
- Found by the real-browser axe run: WordCloud words were nearly invisible on dark surfaces (navy and maroon, now theme-aware tokens); TimingBar segments used white text on pastel status colours in dark mode; a disabled MultiSelect faded its chips below readable contrast (now restyled instead); code blocks and the file viewer that scroll are now keyboard-focusable; Treemap, WordCloud, Heatmap and GraphViewer no longer use `role="img"` around focusable children (now `group`); the FileUpload dropzone no longer nests a file input inside a `role="button"` (the input is hidden) and is named from its visible text; Pie legend names include the visible percentage; GraphViewer node names match their visible text.
- Accessibility (found by new axe tests on open overlays and pickers): the DatePicker and DateRangePicker day grid now has `row` elements and the month and year views are groups; Combobox and MultiSelect list items no longer break the listbox structure, an empty result shows a status message instead of an empty listbox, and the date, range and time inputs no longer carry an invalid `aria-expanded`.
- Input, Textarea, Select and Combobox link helper and error text with `aria-describedby`; Combobox exposes `aria-controls` and `aria-activedescendant`; Escape in a Combobox closes only the list.
- Dropdown: trigger gets `aria-haspopup` and `aria-expanded`, focus moves into the menu, Up/Down/Home/End walk items, focus returns to the trigger.
- Peer range for `lucide-react` is now `>=0.400.0 <2`; removed the `github` icon (brand icons are gone in lucide 1.x).
- Release workflow creates the GitHub release first and publishes to npm only when `NPM_TOKEN` is set; it also runs docs, routes and coverage checks.

### Fixed
- Overlays stack: one Escape closes only the topmost layer (Modal, Drawer, ConfirmDialog, Popover, Dropdown, DatePicker).
- Modal and Drawer lock page scroll while open (nested-safe, no layout shift).
- Dropdown and other menus inside a Modal are no longer clipped by the dialog edge.
- SSR: a Modal, Drawer or Popover that starts open no longer throws on the server.
- Components carry the `'use client'` directive for Next.js App Router.

### Fixed
- `Slider` now updates itself when uncontrolled (`defaultValue`).
- `Toast`: each toast keeps its own timer (a new toast no longer restarts the others), and `duration: 0` keeps a toast until it is closed.
- `TreeView`: Up, Down, Home and End move between rows.
- `Carousel` exposes `role="region"`.
- Docs: Toast, TreeView and DatePicker pages no longer overstate behavior; `docs/ICONS.md` matches `OMEGA_ICONS`; README test count, version and `npm.cmd` commands corrected.

## [1.3.0] - hooks, layout, light class, docs overhaul

### Fixed

- Install docs: the README and Getting started pointed to a GitHub release
  tarball that never existed (404), and `npm install github:arasydafa/omega-os`
  produced a package without `dist`. The package now has a `prepare` script
  (replacing `prepack`), so installs from GitHub, `npm pack` and `npm publish`
  all build it first. The docs describe the paths that actually work.

### Added

- `useTheme`: light and dark in one hook. The `dark` class on `<html>` is the
  source of truth, the choice is remembered in localStorage, it follows the
  system until the user chooses, and it syncs other tabs. `toggle(origin)` plays
  the circular reveal. No provider needed.
- `useMediaQuery(query)` and `useBreakpoint()` with the `BREAKPOINTS` table
  (Tailwind's defaults, which the preset keeps). Safe on the server: false and
  `base` until mount.
- `Stack` (row or column with a gap from the spacing scale, `align`, `justify`,
  `wrap`, `as`) and `Container` (centered, width-capped, responsive padding).
- `tokens.css`: a `.light` class (alongside `.dark`) forces the light theme on an
  element and its children, for example a light card inside a dark page.
- Docs: Playground. Pick a component (Button, Badge, Alert, Input, Tag,
  Progress, Avatar, Spinner), edit its props, and get a live preview with a
  copyable snippet. Theme (page, light, dark) and width (full, 768, 390) can be
  forced. Settings live in the URL, so a link shares exactly what you see.
- Docs: Theme customization (a scoped retheme you can try, the Tailwind recipe
  for the brand color and radius, and a token reference generated from
  `tokens.css`), plus foundations pages for Design principles, Spacing,
  Elevation, Motion, Breakpoints, Dark mode and Accessibility.
- Docs: component pages gain a "Copy for AI" button (the page as markdown), an
  "On this page" rail on wide screens, and a Preview/Code toggle per variant.
  Sidebar groups fold, open on the current page, and remember their state.
- Docs: Getting started, Changelog, API reference (generated from the live
  package entry point), and pages for the new hooks, Stack and Container.
- `AGENTS.md`: usage rules for AI coding assistants.
- `npm run check:routes` (also in CI): fails when a docs route points at a
  missing page or a nav/search link is unregistered.

## [1.2.1] - popover never clipped

### Fixed

- `Popover` rendered inside its parent and was clipped by `overflow-hidden`
  ancestors. It now renders in a portal with fixed positioning: it flips
  between top and bottom and clamps to the viewport, follows the trigger on
  scroll and hides when the trigger scrolls away.
- `Popover` inside a `Modal` or `Drawer` shows above the dialog, and ESC
  closes the popover first, the dialog on the next press.
- Docs: Popover page gains an "Inside a Modal" example.

## [1.2.0] - confirm dialog, popover, tags, lazy Markdown

### Added

- `ConfirmDialog`: alertdialog on top of `Modal`. Focus starts on Cancel,
  async `onConfirm` shows a spinner and blocks dismissal until it settles.
- `Popover`: anchored panel for rich or interactive content, controlled or
  uncontrolled, closes on outside press and ESC and returns focus.
- `Tag` and `TagInput`: removable pill plus a multi-value field (Enter or
  comma adds, Backspace removes, pasted lists are split, `max`).
- `Button` variants `inverse` and `inverse-outline` for navy and other dark fills.
- `Modal` props `initialFocusRef` and `role` (`dialog` | `alertdialog`).
- `npm run test:coverage` (v8, scoped to `src/`), run in CI. New tests cover
  Drawer, Modal, Tabs and Accordion behaviour.
- Release workflow: pushing a `v*` tag publishes to npm with provenance and
  attaches the packed tarball to a GitHub release. `publishConfig` is public.
- Docs: pages, nav, directory and search entries for the new components.

### Changed

- Migration: `Markdown` loads `react-markdown` and `remark-gfm` lazily and both
  moved from `dependencies` to optional `peerDependencies`. If you use
  `Markdown`, run `npm i react-markdown remark-gfm`; without them it renders
  plain text and logs a hint. Apps that skip `Markdown` no longer install or
  bundle them.
- CI cancels superseded runs on the same ref.
- Docs: Icons page loads a static icon map instead of the whole lucide
  namespace (chunk 763 kB down to 29 kB).
- Docs: routes are one table backed by `import.meta.glob`.
- Docs: theme persists in `localStorage`, follows the system preference on first
  visit and is applied before first paint (no flash).
- Docs: readable hero buttons, subtle hero backdrop, wider content column.
- Docs: on small screens the header has an icon-only search button and a compact
  theme toggle. The sidebar keeps the active item in view.

### Fixed

- `Modal` and `Drawer` pulled focus back to the panel whenever the parent
  re-rendered with a new `onClose` function, stealing focus from inputs inside.

## [1.1.1] - latin font subset, full docs site

### Added

- Demo home is now a marketing landing with hero, stats, features,
  live taste, quickstart, and explore sections.
- Demo uses `BrowserRouter` with clean URLs plus a `404.html` fallback,
  so refresh and deep links work on GitHub Pages.
- Demo docs pages gained Guidelines (Do versus Avoid) on key components
  and Accessibility notes (keyboard plus screen-reader behavior) on
  interactive components.
- Demo docs: route-based code splitting. Every docs page loads on demand
  (initial bundle down from 1.4 MB to about 340 KB) with a loading state.
- Demo docs search now matches page content. The `Ctrl+K` index covers
  variants, props, and rules, so queries like maroon or sortable land
  on the right page.
- Demo docs: `HashRouter` multi-page docs (`/` Home, `/components`
  index, `/foundations/*`, `/components/*` per component, `/showcase`
  full examples, 404) with grouped left sidebar, `Ctrl+K` page search,
  breadcrumbs, and per-page Preview/Usage/Variants/API/Rules + Prev/Next.
  Every library component now has its own page.
- Demo and static preview copy use neutral sample names with plain
  punctuation (no project names, no em dashes).
- Docs props drift check (`npm run check:docs`, wired into CI) fails the
  build when a library prop is missing from its docs API table.
- Preview drift check (`npm run check:preview`, wired into CI) keeps the
  static preview icon set and section anchors in sync with the library.
- Demo left nav is now one bordered panel with the scroll inside, so the
  border never hides behind a scrollbar. Groups split with dividers.

### Changed

- Fonts ship latin subset only, cutting bundled font files.
- Demo app is now a full docs shell: sticky header with `Ctrl+K` search,
  collapsible section sidebar with scrollspy, `On this page` TOC, hero plus
  footer, and mobile drawer. Same live examples, grouped by anchors.
- Static `preview.html` uses the same docs layout (hero, section sidebar,
  TOC, scrollspy, icon filter, radius section) and fixes icon rendering via
  `lucide.createIcons()`.

## [1.1.0] — LogViewer success, Modal sizes, TimingBar

### Added

- `LogViewer` `success` level (green `text-success`), filterable like the other levels.
- `Modal` `size` prop (`sm` 380px / `md` 420px default / `lg` 640px / `xl` 896px).
- `TimingBar` stacked segment bar (per-segment labels, legend, total, empty state) for encrypt/transmit/decrypt-style breakdowns.

### Fixed

- `LogViewer` level column widened (`w-12` → `w-16`) so `SUCCESS` never wraps.

### Changed

- Dev toolchain on React 19 (`react`/`react-dom` 19, `@types/react` 19, Testing Library 16); peer stays `>=18`, and the demo app is bumped too.

## [1.0.1] — declarative theme reveal

### Fixed

- Theme reveal is now a declarative CSS wipe (`::view-transition-new(root)`
  keyframes from `--ot-reveal-x/y`) instead of a WAAPI animation raced after
  `transition.ready` — identical in dev and production builds, and instant
  under `prefers-reduced-motion`.

## [1.0.0] — first stable

No code changes since 0.18.0. Pilot repo (vstack) migrated and merged,
141 tests + lint + build green. From here, breaking changes bump MAJOR.

## [0.18.0] — solid button + code block

### Added

- `Button` `solid` variant (surface fill for tool chips and tertiary actions).
- `CodeBlock` (bare snippets with language badge + copy, e.g. `asm` / `diagram`).

## [0.17.0] — real packaging

### Added

- Real packaging: `dist` build (types + JS + tokens), `exports` map, `files` allowlist, `sideEffects` CSS flag, `verify` script, demo resolves published paths with auto-build prereqs.

## [0.16.0] — power batch

### Added

- Power batch: `CommandPalette` (Cmd/Ctrl+K, fuzzy filter, keyboard model), `LogViewer` (levels, follow, filter, cap), `AvatarGroup` (+N overflow), `Markdown` (Omega-styled GFM), `Table` sorting (asc/desc/off, controlled or not), `Table` filter box with live region.

### Fixed

- `Table` sorted memo now depends on the filtered rows, so filtering works with stable (memoized) props instead of showing stale rows.

## [0.15.0] — complex batch

### Added

- Complex batch: `Slider`, `Stepper`, `Timeline`, `TreeView`, `Carousel`, `DatePicker` (custom calendar, id-ID default, keyboard model).
- `DatePicker` month/year drill-down with range-aware grids.

## [0.14.0] — input + primitives

### Added

- `FileUpload` (dropzone + browse, type/size/count validation, removable list).
- Drag-and-drop sortable showcase in the demo app (dnd-kit patterns).
- Primitives batch: `CopyButton`, `Kbd`, `Progress`, `Accordion`, `Drawer`, `Combobox` (`FileViewer` now reuses `CopyButton`).

## [0.13.0] — charts round 2

### Added

- Charts round 2: `Treemap` (squarified layout), `WordCloud` (deterministic scale, draggable words, proximity repulsion, snap-back guard), `Heatmap` (intensity grid).
- Interactive legends: `Pie` segment toggle with recompute, multi-series `Line`/`Scatter` with toggles, `Bar` per-bar toggle, `GraphViewer` node-group legend.
- Rich hover tooltips on `Line`/`Scatter`; legacy single-series props keep working.
- Dedicated chart motion (`ot-duration-chart` 700ms + gentle `ot-ease-smooth`): grow, draw, pop, fade, sweep, resize, and dot-slide utilities.
- Animated show/hide everywhere: sweep, collapse, fade-out before unmount, locked-then-tweened domains, collapsing Bar columns, backwards fill for staggers.
- Animated chart domains: Line/Scatter/Bar rescale with a tween toward visible data; `useTweenedNumber` hook (reduced-motion aware).
- Axis labels show final values while dots glide; `formatTick` helper.
- Interactive navigation demo (stateful Code/Issues/Pulls).

### Fixed

- Locked chart/graph scale across legend toggles so survivors never jump; rapid re-show cancels pending hides.
- Line dots slide in along the line direction instead of popping.
- Demo CI installs root dependencies first so linked UI source resolves peers.

## [0.12.0] — charts + graph

### Added

- Charts batch: `Pie` (donut/pie + legend), `Bar`, `Line` (area + dots), `Scatter` — custom SVG, no extra dependency.
- `GraphViewer`: layered auto-layout, pan/zoom controls, node selection.

### Fixed

- `GraphViewer` traps wheel scroll (non-passive listener) so zooming never scrolls the page.

## [0.11.0] — viewers batch

### Added

- Viewers batch: `FileViewer` (numbered code + copy), `Image` (aspect, skeleton, error placeholder), photo `Avatar` with initials fallback.

## [0.10.0] — canonical theme reveal

### Added

- Canonical `toggleThemeReveal` theme utility (Circular Reveal from the click point, token-driven, apply-once guarantee) with tests; demo and static preview share the same implementation.

## [0.9.1] — smooth theme reveal

### Fixed

- Theme reveal reads duration and easing from tokens (`ot-duration-reveal`, `ot-ease-smooth`) with a gentle-start curve, identical in demo and static preview.

## [0.9.0] — navigation depth + foundations

### Added

- `SearchBar` (clear button, shortcut hint, Escape to clear) and `SubmenuBar` (secondary strip with count badges).
- Foundations showcase in the demo app (typography scale, brand/status/surface swatches).
- Slow motion token (`ot-duration-slow`, `ot-transition-slow`) used by sidebar collapse.
- Navigation nesting: `NavbarLink.children` dropdown menus, 3-level `Sidebar` submenus.
- `OMEGA_ICONS` canonical icon list + `iconComponentName` helper with resolving test.
- Sliding active indicators on `Tabs` and `SubmenuBar`.
- `Table` per-column `skeleton` override with alignment-aware default.
- Foundations parity with preview (hover/tint swatches, radius card, usage notes, example sentences, rich-text sample, icon gallery).

### Fixed

- Dark-mode toggle hardened against icon-CDN and View Transition failures (class toggles exactly once).
- Modal backdrop now blurs the page behind it.
- Demo header transparency via color-mix (invalid opacity modifier removed).
- Demo dev server serves workspace fonts (fs.allow) instead of falling back to system fonts.
- Demo subtitle reads the package version dynamically; static preview copy is version-free.

## [0.8.0] — complements + hardening

### Added

- Complements batch: `Card`, `Avatar`, `Spinner`, `Radio`, `Checkbox`, `Switch`.
- Tokens: z-index scale (`ot-z-*`), motion (`ot-duration-*`, `ot-ease-*`, `ot-transition`), focus ring (`ot-ring`).
- Self-hosted fonts via Fontsource (no more Google Fonts network import).
- ESLint with local `no-emoji` rule + `lint` script.
- CI workflow: typecheck, lint, tests, and demo build on `main` and `dev`.

## [0.7.0] — navigation batch

### Added

- Navigation batch: `Breadcrumbs` (aria-current page), `Tabs` (arrow-key navigation), `Navbar` (brand + active links + actions), `Sidebar` (inline submenu + collapse rail).

### Fixed

- Sidebar collapse animation: animated width/label/submenu height, no icon jump, collapsed icon perfectly centered.

## [0.6.0] — data batch

### Added

- Data batch: `Table` (typed columns, selection, skeleton loading, empty fallback), `Pagination` (ellipsis window), `EmptyState`, `Skeleton`.

## [0.5.0] — overlay batch

### Added

- Overlay batch: `Toast` (`ToasterProvider` + `useToast`), `Modal` (portal + focus trap), `Dropdown` (flyout submenu), `Tooltip`.
- Overlay motion tokens: `ot-anim-*` enter/exit keyframes (fade, pop, slide-right) with `prefers-reduced-motion` guard; Toast/Modal/Dropdown/Tooltip play exit animation via delayed unmount.

## [0.4.0] — test + demo infra

### Added

- Vitest + Testing Library + jsdom suite: 24 tests across `Button`, `Badge`, `Alert`, `Input`/`Textarea`/`Select` (`npm test`).
- `apps/demo` Vite mini-app rendering all components with the Omega preset, including circular-reveal theme toggle.
- Labels associated to controls via `useId` (`Input`, `Textarea`, `Select`).

### Fixed

- Error border now swaps (`border-danger` + `focus:border-danger`) instead of stacking with `border-ot-border`, so the maroon border actually shows.
- Documented: consumers must include UI package source in Tailwind `content` or library classes are not generated.

## [0.3.0] — core components

### Added

- React components: `Button`, `Badge`, `Alert`, `Input`, `Textarea`, `Select` with full prop types.
- Spacing (`ot-1..ot-8`) and shadow (`ot-sm/md/lg`) tokens + preset keys.
- Preset `navy-bg` / `navy-text` / `maroon-bg` keys for theme-aware tints.

## [0.2.0] — tokens stable

### Added

- Functional status colors for alerts + toasts: info blue (`#1D4ED8`), warning yellow (`#B45309`), success green (`#15803D`), danger maroon (`#7B1E26`), with dark-mode variants.
- Theme-aware `--ot-navy-text` token (`#1E3A5F` light / `#C9DAEF` dark) for text on navy tints.
- Surface swatches section in `preview.html` (bg, surface, surface-2, border, text, muted).
- Interactive `preview.html`: clickable table + pagination, sidebar collapse + submenu, navbar dropdown + flyout, live toasts, working modal, circular-reveal dark toggle, icon gallery (90 icons).
- `docs/ICONS.md`: security/infra and people/content icon groups with one-icon-one-meaning rules.

### Fixed

- Dark-mode readability: navy text/icons on navy tints (navbar + sidebar active states, badges, alerts) now use `navy-text`.
- Dark muted brightened `#9AA3AF` → `#A6AEB9` for non-highlighted nav items.

## [0.1.0] — initial tokens

### Added

- Brand tokens: navy primary, maroon danger-only, dark-grey/white/black surfaces (light default + `.dark`).
- Typography: `Plus Jakarta Sans` + `JetBrains Mono` with type scale.
- Shape: rounded `8 / 12 / 16 / 20px`, no sharp corners.
- `tailwind.preset.js` (Tailwind v3, `darkMode: class`) and base `tokens.css`.
- Static `preview.html` and `docs/ICONS.md` (initial set).
