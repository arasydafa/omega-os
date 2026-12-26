# Contributing

1. Fork or branch from `main` (`feat/*`, `fix/*`).
2. `npm ci` at the repo root and in `apps/demo`.
3. Before a PR run `npm run check`, `lint`, `check:docs`, `check:routes`, `test`, `build`, `verify`.
4. Every public prop must appear in the component's docs page table. A new docs page goes into
   `PAGE_ROUTES`, `docs-nav.tsx`, `search-index.ts` and `scripts/check-docs-props.cjs`.
5. Add a line to `CHANGELOG.md` under Unreleased.

Design rules live in `AGENTS.md`: tokens instead of hex, lucide icons only, no emoji, navy primary,
maroon for danger only. Releases are tagged by the maintainer; do not tag or publish from a PR.
