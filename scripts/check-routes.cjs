/**
 * Docs route drift check.
 *
 * A typo in PAGE_ROUTES only throws when the router module loads in the
 * browser, so neither tsc nor vite build catches it. This verifies that:
 * - every PAGE_ROUTES file exists and exports a component named after the file,
 * - every sidebar link (docs-nav.tsx) and search entry (search-index.ts)
 *   points at a registered route.
 */
const fs = require('fs');
const path = require('path');

const src = path.join(__dirname, '..', 'apps', 'demo', 'src');
const read = (f) => fs.readFileSync(path.join(src, f), 'utf8');
const errors = [];

const router = read('router.tsx');
const table = router.slice(router.indexOf('PAGE_ROUTES'), router.indexOf('PAGE_LOADERS'));
const routes = [...table.matchAll(/\[\s*'([^']+)'\s*,\s*'([^']+)'\s*\]/g)].map((m) => ({ route: m[1], file: m[2] }));
if (routes.length < 50) errors.push(`PAGE_ROUTES parsed only ${routes.length} entries; parser out of date?`);

const seen = new Set();
for (const { route, file } of routes) {
  if (seen.has(route)) errors.push(`duplicate route: /${route}`);
  seen.add(route);
  const full = path.join(src, 'pages', `${file}.tsx`);
  if (!fs.existsSync(full)) {
    errors.push(`/${route}: missing file pages/${file}.tsx`);
    continue;
  }
  const name = file.slice(file.lastIndexOf('/') + 1);
  if (!new RegExp(`export (function|const) ${name}\\b`).test(fs.readFileSync(full, 'utf8'))) {
    errors.push(`/${route}: pages/${file}.tsx does not export ${name}`);
  }
}

const known = new Set(['/', '/components', '/showcase', ...routes.map((r) => `/${r.route}`)]);
for (const f of ['docs-nav.tsx', 'search-index.ts']) {
  for (const m of read(f).matchAll(/\bto: '(\/[^']*)'/g)) {
    if (!known.has(m[1])) errors.push(`${f}: link to unregistered route ${m[1]}`);
  }
}

if (errors.length) {
  console.error(errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}
console.log(`check:routes OK (${routes.length} pages, nav and search links all resolve)`);
