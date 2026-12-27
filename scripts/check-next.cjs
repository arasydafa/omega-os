#!/usr/bin/env node
// Builds examples/next-tailwind4 (Next.js App Router, Tailwind 4) against the packed tarball, starts it,
// and checks the server-rendered HTML and the generated CSS. Run after `npm run build`.
const { execFileSync, spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const root = path.join(__dirname, '..');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'omega-next-'));
const run = (cmd, args, cwd, opts = {}) => execFileSync(cmd, args, { cwd, stdio: 'inherit', ...opts });
const PORT = 4792;

function fail(msg) {
  console.error(`check:next FAILED: ${msg}`);
  process.exitCode = 1;
}

(async () => {
  const packDir = path.join(tmp, 'pack');
  fs.mkdirSync(packDir);
  const out = execFileSync('npm', ['pack', '--silent', '--pack-destination', packDir], { cwd: root }).toString().trim().split('\n').pop();
  const tgz = path.join(packDir, out);
  const app = path.join(tmp, 'app');
  fs.cpSync(path.join(root, 'examples', 'next-tailwind4'), app, { recursive: true });
  run('npm', ['install', '--no-save', '--no-audit', '--no-fund', tgz], app);
  run('npx', ['next', 'build'], app, { env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' } });

  const server = spawn('npx', ['next', 'start', '-p', String(PORT)], { cwd: app, stdio: 'inherit', env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' } });
  try {
    let html = '';
    for (let i = 0; i < 60; i++) {
      try {
        const r = await fetch(`http://localhost:${PORT}/`);
        if (r.ok) {
          html = await r.text();
          break;
        }
      } catch {
        /* not up yet */
      }
      await new Promise((r) => setTimeout(r, 500));
    }
    if (!html) return fail('the server did not answer');
    // Server components rendered on the server.
    // React puts comment nodes between adjacent text, so compare with those removed.
    const plain = html.replace(/<!-- -->/g, '');
    for (const text of ['Server rendered', 'Heads up', 'Quarterly', 'Server button', 'Clicked 0 times']) {
      if (!plain.includes(text)) fail(`HTML is missing "${text}"`);
    }
    if (!/role="switch"/.test(html)) fail('the client Switch was not server-rendered');
    // CSS: the tokens and the classes the page uses, compiled by Tailwind 4.
    const hrefs = [...html.matchAll(/href="([^"]+\.css[^"]*)"/g)].map((m) => m[1]);
    if (hrefs.length === 0) return fail('no stylesheet linked');
    let css = '';
    for (const h of hrefs) css += await (await fetch(new URL(h, `http://localhost:${PORT}/`))).text();
    for (const needle of ['--ot-bg', '.bg-ot-bg', '.text-ot-text', '.rounded-ot-md', '.bg-navy', '.dark']) {
      if (!css.includes(needle)) fail(`CSS is missing ${needle}`);
    }
    if (!process.exitCode) console.log('check:next OK (build, server render and Tailwind 4 CSS)');
  } finally {
    server.kill();
    fs.rmSync(tmp, { recursive: true, force: true });
  }
})().catch((e) => {
  fail(e.message);
});
