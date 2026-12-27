# Using @omega-os/ui (notes for AI coding assistants)

Short rules so generated code matches the design system. Human docs live at
https://arasydafa.github.io/omega-os/.

## Setup

- `import '@omega-os/ui/tokens.css'` once, at the app entry.
- Tailwind 3: `presets: [require('@omega-os/ui/tailwind.preset.js')]` and add
  `./node_modules/@omega-os/ui/dist/**/*.js` to `content`.
- Tailwind 4: no config file; in the CSS entry `@import "tailwindcss"; @import "@omega-os/ui/tokens.css"; @import "@omega-os/ui/tailwind.css";`.
  Same class names as v3 (`bg-ot-bg`, `rounded-ot-md`).
- Peers: react, react-dom, tailwindcss 3 or 4, lucide-react. `Markdown` also needs
  the optional `react-markdown` and `remark-gfm`.

## Rules

- Colors come from tokens, never hex: `bg-ot-bg`, `bg-ot-surface`,
  `border-ot-border`, `text-ot-text`, `text-ot-muted`, `bg-navy`.
- Navy is the primary color. Maroon is for danger only.
- Radius by element: `rounded-ot-md` for inputs and standard (md) buttons,
  `rounded-ot-sm` for small controls (sm buttons, chips, icon buttons), `rounded-ot-lg` cards and modals.
- Icons: `lucide-react` only. No emoji in the UI.
- Dark mode is the `dark` class on `<html>`. Do not branch on theme in
  components (no `useTheme()` conditionals); prefer tokens, which already switch. A
  `dark:` class is allowed only where a token cannot express the colour.
- Prefer a library component over hand-built markup (Button, Modal, Popover,
  ConfirmDialog, Tag/TagInput, Table, Tabs).
- Destructive actions use `ConfirmDialog` with `tone="danger"`.
- Theme: `useTheme()` (never hand-roll the `dark` class). Screen size in code: `useBreakpoint()`.
  Prefer responsive Tailwind classes first.
- Direction: use logical classes (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `border-s`, `text-start`), never `ml-*`, `pr-*`, `left-*`, `text-left`. `npm run check:rtl` enforces it.
- Native attributes (`id`, `data-*`, `aria-*`) are forwarded to a component's root element; `Button`, `Navbar`, `Sidebar`, `SubmenuBar` accept `href` for real links.
- Layout: `Stack` (flex with a gap from the scale) and `Container` (centered, capped width)
  instead of repeating flex and max-width classes.

## Working in this repo

- Before a PR run `npm run check`, `lint`, `check:docs`, `test`, `build`, then
  `verify` (inspects the built `dist`).
- Every public prop must appear in the component's docs page table
  (`npm run check:docs`).
- New docs page: add it to `PAGE_ROUTES`, `docs-nav.tsx`, `search-index.ts`
  and `scripts/check-docs-props.cjs`.
- Do not tag or publish releases unless asked.
