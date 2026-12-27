#!/usr/bin/env node
// Next.js server components cannot call hooks. A component that does must start with 'use client',
// or a consumer's server page that renders it fails at build time.
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'src', 'components');
const HOOK = /\buse(State|Effect|LayoutEffect|Ref|Id|Context|Memo|Callback|Reducer|Messages|Escape\w*|ScrollLock|Theme|Breakpoint|Tweened\w*)\s*\(/;
const bad = [];
let n = 0;
for (const f of fs.readdirSync(dir)) {
  if (!f.endsWith('.tsx') || f.endsWith('.test.tsx')) continue;
  n++;
  const src = fs.readFileSync(path.join(dir, f), 'utf8');
  if (HOOK.test(src) && !src.trimStart().startsWith("'use client'")) bad.push(f);
}
if (n < 60) {
  console.error(`check:use-client found only ${n} components, the path is probably wrong`);
  process.exit(1);
}
if (bad.length) {
  console.error("Components that call hooks must start with 'use client':\n  " + bad.join('\n  '));
  process.exit(1);
}
console.log(`check:use-client OK (${n} components)`);
