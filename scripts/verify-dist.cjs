// Verifies the packed output: every exports-map target exists on disk.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

const targets = new Set();
const collect = (node) => {
  if (typeof node === 'string') {
    if (!node.startsWith('./')) return;
    targets.add(node);
  } else if (node && typeof node === 'object') {
    Object.values(node).forEach(collect);
  }
};
collect(pkg.exports);
targets.add(pkg.main);
targets.add(pkg.module);
targets.add(pkg.types);

let ok = true;

// tokens.json must carry the real tokens, and dark must actually differ from light.
const tokens = JSON.parse(fs.readFileSync(path.join(root, 'dist/tokens.json'), 'utf8'));
for (const [what, cond] of [
  ['light has --ot-bg', tokens.light['--ot-bg'] === '#ffffff'],
  ['dark overrides --ot-bg', tokens.dark['--ot-bg'] && tokens.dark['--ot-bg'] !== tokens.light['--ot-bg']],
  ['dark keeps tokens it does not override', tokens.dark['--ot-navy'] === tokens.light['--ot-navy']],
  ['at least 40 tokens', Object.keys(tokens.light).length >= 40],
]) {
  console.log((cond ? 'OK   ' : 'FAIL ') + 'tokens.json: ' + what);
  if (!cond) process.exitCode = 1;
}
for (const t of targets) {
  const full = path.join(root, t);
  const exists = fs.existsSync(full);
  console.log((exists ? 'OK   ' : 'MISS ') + t);
  if (!exists) ok = false;
}
if (!ok) process.exit(1);
