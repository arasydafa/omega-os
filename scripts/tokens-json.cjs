// Turns src/tokens.css into dist/tokens.json: { light, dark } maps of CSS custom
// properties, for design tools, native apps and anything that cannot read CSS.
// `dark` is the full dark theme (light values with the .dark overrides applied).
const fs = require('fs');
const path = require('path');

function parseTokens(css) {
  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const darkAt = stripped.indexOf('.dark {');
  if (darkAt < 0) throw new Error('tokens.css has no .dark block');
  const lightAt = stripped.indexOf(':root');
  const vars = (block) => {
    const out = {};
    for (const m of block.matchAll(/(--ot-[\w-]+)\s*:\s*([^;]+);/g)) out[m[1]] = m[2].trim().replace(/\s+/g, ' ');
    return out;
  };
  const light = vars(stripped.slice(lightAt, darkAt));
  const dark = { ...light, ...vars(stripped.slice(darkAt, stripped.indexOf('}', darkAt))) };
  return { light, dark };
}

function writeTokensJson(root) {
  const css = fs.readFileSync(path.join(root, 'src/tokens.css'), 'utf8');
  const tokens = parseTokens(css);
  const dest = path.join(root, 'dist/tokens.json');
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, JSON.stringify(tokens, null, 2) + '\n');
  console.log(`wrote dist/tokens.json (${Object.keys(tokens.light).length} light, ${Object.keys(tokens.dark).length} dark)`);
}

module.exports = { parseTokens, writeTokensJson };
if (require.main === module) writeTokensJson(path.join(__dirname, '..'));
