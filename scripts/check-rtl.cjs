#!/usr/bin/env node
// Fails on physical-direction Tailwind classes in the components. Use the logical ones
// (ms/me/ps/pe, start/end, border-s/e, text-start/end) so layouts mirror under dir="rtl".
// Exceptions are listed below with the reason.
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'src', 'components');
const PHYSICAL =
  /^(?:[a-z-]+:)*-?(?:ml|mr|pl|pr|left|right|text-left|text-right|border-l|border-r|rounded-l|rounded-r|rounded-tl|rounded-tr|rounded-bl|rounded-br|float-left|float-right|space-x|divide-x|origin-left|origin-right)(?:-[\w\-./[\]()%+,]+)?$/;

// file -> tokens allowed there, and why.
const ALLOW = {
  // Centering pair: `left-1/2 -translate-x-1/2` is symmetric, a logical `start-1/2` would not be.
  '*': ['left-1/2'],
  // Physical sides named by a public prop value ('left' | 'right').
  'Drawer.tsx': ['right-0', 'left-0', 'border-l', 'border-r'],
  'Tooltip.tsx': ['right-[calc(100%+8px)]', 'left-[calc(100%+8px)]'],
  'Table.tsx': ['text-left', 'text-right'], // ALIGN map: align="left" means left
};

const bad = [];
for (const f of fs.readdirSync(dir)) {
  if (!f.endsWith('.tsx') || f.endsWith('.test.tsx')) continue;
  const allowed = new Set([...(ALLOW['*'] || []), ...(ALLOW[f] || [])]);
  const src = fs.readFileSync(path.join(dir, f), 'utf8');
  src.split('\n').forEach((line, i) => {
    for (const m of line.matchAll(/(?<=[\s"'`{(])[\w\-:[\]()/.,%+]+(?=[\s"'`}),])/g)) {
      const t = m[0];
      if (PHYSICAL.test(t) && !allowed.has(t) && !/^(left|right)$/.test(t)) bad.push(`${f}:${i + 1}  ${t}`);
    }
  });
}
if (bad.length) {
  console.error('Physical direction classes found (use logical ones, or add a reason to ALLOW in scripts/check-rtl.cjs):');
  for (const b of bad) console.error('  ' + b);
  process.exit(1);
}
console.log('check:rtl OK (no physical direction classes outside the allowlist)');
