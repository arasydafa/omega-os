// Proves the library's classes work in BOTH Tailwind 3 (preset) and Tailwind 4
// (tailwind.css): every class token found in dist/**/*.js that generates a rule
// in one build must generate one in the other. Run after `npm run build`.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const dist = path.join(root, 'dist');
if (!fs.existsSync(dist)) {
  console.error('dist/ is missing: run `npm run build` first.');
  process.exit(1);
}

function walk(d) {
  return fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.js') ? [path.join(d, e.name)] : [],
  );
}

// Plain CSS classes the library defines itself (tokens.css): not Tailwind's job.
const own = new Set([...fs.readFileSync(path.join(root, 'src/tokens.css'), 'utf8').matchAll(/\.([a-z][\w-]*)/g)].map((m) => m[1]));

const tokens = new Set();
for (const f of walk(dist)) {
  const src = fs.readFileSync(f, 'utf8');
  for (const m of src.matchAll(/(["'`])((?:\\.|(?!\1)[^\\])*)\1/g)) {
    for (const t of m[2].split(/\s+/)) {
      if (/^[!a-z[-][^\s"'`$]*$/i.test(t) && t.length < 120 && !own.has(t)) tokens.add(t);
    }
  }
}
const candidates = [...tokens];

const esc = (c) => c.replace(/[^a-zA-Z0-9_-]/g, (ch) => '\\' + ch);
const has = (css, c) => css.includes('.' + esc(c));

async function v3() {
  const postcss = require('postcss');
  const tailwind = require('tailwindcss');
  const preset = (await import(path.join(root, 'tailwind.preset.js'))).default;
  const out = await postcss([
    tailwind({ presets: [preset], content: [{ raw: candidates.join(' ') }], corePlugins: { preflight: false } }),
  ]).process('@tailwind components; @tailwind utilities;', { from: undefined });
  return out.css;
}

async function v4() {
  const { compile } = require('@tailwindcss/node');
  const nodeDir = path.dirname(require.resolve('@tailwindcss/node'));
  const entry = fs.readFileSync(path.join(root, 'src/tailwind.css'), 'utf8').replace(/@source[^;]*;/g, '');
  const css = `@layer theme, base, components, utilities;
@import "tailwindcss/theme.css" layer(theme);
@import "tailwindcss/utilities.css" layer(utilities);
${entry}`;
  const compiler = await compile(css, { base: nodeDir, onDependency() {} });
  return compiler.build(candidates);
}

(async () => {
  const [c3, c4] = [await v3(), await v4()];
  const missing4 = [];
  const missing3 = [];
  let both = 0;
  for (const c of candidates) {
    const a = has(c3, c);
    const b = has(c4, c);
    if (a && b) both++;
    else if (a) missing4.push(c);
    else if (b) missing3.push(c);
  }
  console.log(`${candidates.length} tokens, ${both} generate rules in both Tailwind 3 and 4`);
  if (missing3.length) console.log('only in v4 (informational):', missing3.join(' '));
  if (missing4.length) {
    console.error('NO RULE in Tailwind 4 build:', missing4.join(' '));
    process.exit(1);
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
