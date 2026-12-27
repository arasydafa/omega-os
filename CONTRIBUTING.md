# Contributing

1. Fork or branch from `main` (`feat/*`, `fix/*`).
2. `npm ci` at the repo root and in `apps/demo`.
3. Before a PR run `npm run check`, `lint`, `check:docs`, `check:routes`, `test`, `build`, `verify`.
4. Every public prop must appear in the component's docs page table. A new docs page goes into
   `PAGE_ROUTES`, `docs-nav.tsx`, `search-index.ts` and `scripts/check-docs-props.cjs`.
5. Add a line to `CHANGELOG.md` under Unreleased.

Design rules live in `AGENTS.md`: tokens instead of hex, lucide icons only, no emoji, navy primary,
maroon for danger only. Releases are tagged by the maintainer; do not tag or publish from a PR.

## Accessibility tests

`npm test` runs axe-core on open overlays and pickers in jsdom (jsdom cannot compute colour contrast). `npm run test:e2e` runs axe in Chromium on every docs route in light and dark, with reduced motion so colours are final. Build first: `npm run build && (cd apps/demo && npx vite build)`, and install the browser once with `npx playwright install chromium`.

## Visual snapshots

`e2e/visual.spec.ts` compares screenshots of 16 docs pages (light and dark) with baselines in `e2e/visual.spec.ts-snapshots`. They are Linux Chromium renders from CI, so the spec only runs on Linux; on macOS and Windows it is skipped. Baselines made anywhere else (even the official Playwright Docker image) differ by about 1% of pixels, so do not generate them locally.

When a change is meant to look different, CI fails and uploads the rendered images as the `visual-actual` artifact. Run `sh scripts/adopt-visual.sh <run-id>`, look at the changed images in the diff, and commit them with the change.
