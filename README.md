# OmegaOS UI (`@omega-os/ui`)

[![CI](https://github.com/arasydafa/omega-os/actions/workflows/ci.yml/badge.svg)](https://github.com/arasydafa/omega-os/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/arasydafa/omega-os?sort=semver)](https://github.com/arasydafa/omega-os/releases)
[![License: MIT](https://img.shields.io/github/license/arasydafa/omega-os)](LICENSE)
[![Demo](https://img.shields.io/website?url=https%3A%2F%2Farasydafa.github.io%2Fomega-os%2F&label=demo)](https://arasydafa.github.io/omega-os/)

Modern minimalist React design system. Navy/maroon/dark-grey, light mode by
default with dark via `class="dark"`, rounded everything, lucide icons only.

**Live demo:** https://arasydafa.github.io/omega-os/

## Features

- 50+ components, 250+ tests: layout (Navbar, Sidebar), overlays (Modal,
  Drawer, Toast), data display (Table, Pagination, custom SVG Charts,
  GraphViewer), forms, navigation, and viewers (FileViewer, CodeBlock).
- Theme tokens as CSS variables (`--ot-*`) + Tailwind preset with semantic
  classes (`bg-ot-surface`, `text-navy-text`, `bg-success-bg`, ...).
- Self-hosted fonts (Plus Jakarta Sans + JetBrains Mono), offline-friendly.
- View-Transitions theme reveal, exit animations, reduced-motion support.

## Install

The package is not on npm yet, so install it from GitHub. The package builds
itself during install, so the first install takes a few seconds:

```bash
npm install github:arasydafa/omega-os lucide-react
```

Pin a commit for a reproducible install, for example
`github:arasydafa/omega-os#<commit>`. Older tags (v1.1.x) do not build on install, so do not pin them.

Other ways, before the first npm release:

```bash
# a packed tarball (npm pack builds it first)
git clone https://github.com/arasydafa/omega-os && cd omega-os
npm install && npm pack        # writes omega-os-ui-<version>.tgz
npm install ../omega-os/omega-os-ui-<version>.tgz   # in your app

# or link a local checkout (build it once with `npm run build`)
npm install file:../omega-os
```

Once the package is published to npm it will be `npm install @omega-os/ui lucide-react`.
Tagging a release (`v*`) publishes to npm and attaches the tarball to a GitHub
release; that has not happened yet.

Peer dependencies: `react` and `react-dom` (>=18), `tailwindcss` ^3.3 or ^4, and
`lucide-react`. The `Markdown` component additionally needs two optional
peers, loaded only when you render it:

```bash
npm install react-markdown remark-gfm
```

Without them `Markdown` falls back to plain text and logs a hint.

## Usage

1. Import tokens in `src/main.tsx` (JS import, so the bundler resolves the
   package `exports` map in both dev and build):

```tsx
import '@omega-os/ui/tokens.css';
import './index.css';
```

2. Wire up Tailwind. (Design tokens are also available as JSON, for design tools and native apps: `import tokens from '@omega-os/ui/tokens.json'` gives `{ light, dark }` maps of the `--ot-*` values.)

   **Tailwind 3**: register the preset in `tailwind.config.js` (include the UI
   dist so library classes are generated):

```js
export default {
  presets: [require('@omega-os/ui/tailwind.preset.js')],
  content: ['./index.html', './src/**/*.{ts,tsx}', './node_modules/@omega-os/ui/dist/**/*.js'],
};
```

   **Tailwind 4**: there is no config file. Import the tokens and the theme
   next to Tailwind in your CSS entry. The theme file already tells Tailwind to
   scan the library, so no `content` or `@source` line is needed:

```css
@import "tailwindcss";
@import "@omega-os/ui/tokens.css";
@import "@omega-os/ui/tailwind.css";
```

   It maps the same `--ot-*` tokens to the same class names, defines the `dark`
   variant as the `.dark` class (not the OS setting), and restores the pointer
   cursor on buttons that Tailwind 3's preflight used to give. That cursor rule
   has zero specificity, so any rule of yours wins.

3. Use semantic classes:

```
bg-ot-bg text-ot-text
bg-ot-surface border-ot-border rounded-ot-md
bg-navy text-white
bg-info-bg text-info / bg-warning-bg text-warning / bg-success-bg text-success / bg-danger-bg text-danger
```

4. Dark mode: toggle `class="dark"` on `<html>`. The `toggleThemeReveal(x, y, apply)`
   helper does it with a circular wipe from the click point.

### Hooks and layout

```tsx
import { Container, Stack, useBreakpoint, useTheme } from '@omega-os/ui';

function Page() {
  const { theme, toggle } = useTheme(); // dark class on <html>, remembered, follows the system
  const bp = useBreakpoint(); // 'base' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'
  return (
    <Container size="lg" as="main">
      <Stack gap={4}>
        <button onClick={(e) => toggle({ x: e.clientX, y: e.clientY })}>{theme}</button>
      </Stack>
    </Container>
  );
}
```

## Principles

- Modern minimalist. Brand: navy `#1E3A5F` (primary), maroon `#7B1E26`
  (danger only), dark-grey `#2B2F36`, white, black.
- Status (alerts + toasts): info blue `#1D4ED8`, warning yellow `#B45309`,
  success green `#15803D`, danger maroon `#7B1E26` (light mode).
- Typography: `Plus Jakarta Sans` (UI) + `JetBrains Mono` (code).
- Rounded everything: `8 / 12 / 16 / 20px` + `full` for pills. No `rounded-none`.
- Icons via `lucide-react` only, no emoji. Full list in `docs/ICONS.md`.

## Rules

- Never place `navy` text on `navy-bg` tint — always use `navy-text` on
  `navy-bg` (theme-aware: dark `#1E3A5F` on light tint, light `#C9DAEF` on
  dark tint).
- `trash-2` + maroon are destructive-only. `triangle-alert` is warning-only
  (yellow), `octagon-x` is error-only (maroon).

## Demo

Interactive React showcase of every component:

```
cd apps/demo && npm install && npm run dev   # http://localhost:5173
```

The static `preview.html` in the repo root shows tokens and core patterns
without React.

## Development

Two installs are required (root holds the shared toolchain, the demo has its own):

```
# from the repo root
npm install
npm run check   # typecheck
npm run lint    # eslint, incl. no-emoji rule
npm test        # vitest
npm run build   # dist build (types + JS + tokens)

cd apps/demo
npm install
npm run build   # typecheck + production build
```

Work happens on `dev` (or `feat/*`), releases merge to `main` with a version
bump + changelog + tag. See `docs/VERSIONING.md`.

## Status

v2.0.0 — a small major: four breaking changes (see `docs/MIGRATION-2.md`), plus real links, plain-form posting, RTL, Tailwind 4 and Next.js checks. 390+ tests green. See `CHANGELOG.md`.

## License

MIT © 2026 Arasy Dafa Sulistya Kurniawan. See [LICENSE](LICENSE).
