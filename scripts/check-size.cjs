// Bundle-size budget. Bundles the built library the way an app would (React and
// lucide left external, minified, tree-shaken) and checks the gzip size.
//   - one component must stay small, which proves tree-shaking works
//   - the whole library must not grow past its budget unnoticed
// Run after `npm run build`. Raise a budget on purpose, in a PR, with a reason.
const fs = require('fs');
const os = require('os');
const path = require('path');
const zlib = require('zlib');

const root = path.join(__dirname, '..');
const dist = path.join(root, 'dist/index.js');
if (!fs.existsSync(dist)) {
  console.error('dist/ is missing: run `npm run build` first.');
  process.exit(1);
}

const BUDGETS = [
  { name: 'Button only', code: `export { Button } from ${JSON.stringify(dist)};`, maxGzipKB: 1.5 },
  { name: 'Button + Modal + Input', code: `export { Button, Modal, Input } from ${JSON.stringify(dist)};`, maxGzipKB: 4.5 },
  { name: 'whole library', code: `export * from ${JSON.stringify(dist)};`, maxGzipKB: 48 },
];

(async () => {
  const { rolldown } = await import('rolldown');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omega-size-'));
  let failed = false;
  for (const b of BUDGETS) {
    const entry = path.join(dir, 'entry.mjs');
    fs.writeFileSync(entry, b.code);
    const bundle = await rolldown({
      input: entry,
      external: [/^react(\/.*)?$/, /^react-dom(\/.*)?$/, /^lucide-react(\/.*)?$/, 'react-markdown', 'remark-gfm'],
      treeshake: true,
      logLevel: 'silent',
    });
    const { output } = await bundle.generate({ format: 'esm', minify: true });
    const code = output.filter((o) => o.type === 'chunk').map((o) => o.code).join('\n');
    const kb = zlib.gzipSync(code).length / 1024;
    const ok = kb <= b.maxGzipKB;
    if (!ok) failed = true;
    console.log(`${ok ? 'OK  ' : 'OVER'} ${b.name}: ${kb.toFixed(1)} kB gzip (budget ${b.maxGzipKB} kB)`);
  }
  fs.rmSync(dir, { recursive: true, force: true });
  if (failed) process.exit(1);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
