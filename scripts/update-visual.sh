#!/bin/sh
# Regenerates the visual baselines inside the official Playwright image (Linux Chromium,
# the same renderer CI uses). Needs Docker. The repo is copied in, so host node_modules
# (macOS binaries) and the working tree are never touched except for the snapshot folder.
set -eu
VERSION=$(node -p "require('@playwright/test/package.json').version")
ROOT=$(cd "$(dirname "$0")/.." && pwd)
docker run --rm -v "$ROOT":/src:ro -v "$ROOT/e2e":/out -w /tmp \
  "mcr.microsoft.com/playwright:v${VERSION}-noble" sh -ec '
    mkdir /tmp/w && cd /src && tar cf - --exclude=node_modules --exclude=dist --exclude=.git --exclude=playwright-report --exclude=test-results . | tar xf - -C /tmp/w
    cd /tmp/w && npm ci --no-audit --no-fund >/dev/null && npm run build >/dev/null
    cd apps/demo && npm ci --no-audit --no-fund >/dev/null && npx vite build >/dev/null && cd ../..
    CI=1 npx playwright test e2e/visual.spec.ts --update-snapshots
    rm -rf /out/visual.spec.ts-snapshots && cp -r e2e/visual.spec.ts-snapshots /out/
  '
