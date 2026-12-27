import { readFileSync } from 'node:fs';
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// Every docs route, read from the router so new pages are covered automatically.
const router = readFileSync('apps/demo/src/router.tsx', 'utf8');
const ROUTES = [...router.matchAll(/^\s*\['([a-z0-9/-]+)',\s*'[A-Za-z/]+'\]/gm)].map((m) => `/${m[1]}`);

test('the route list is read correctly', () => {
  expect(ROUTES.length).toBeGreaterThan(80);
});

for (const theme of ['light', 'dark'] as const) {
  test.describe(`axe, ${theme} theme`, () => {
    // Reduced motion makes the entrance animations instant, so colours are final when axe measures them.
    test.use({ colorScheme: theme, reducedMotion: 'reduce' });
    for (const route of ROUTES) {
      test(route, async ({ page }) => {
        await page.addInitScript((t) => localStorage.setItem('omega-theme', t), theme);
        await page.goto(route);
        await page.locator('main, [role="main"], h1').first().waitFor();
        // Let entrance animations finish so colours are final when measured.
        await page.waitForTimeout(400);
        const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
        expect(
          violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`),
        ).toEqual([]);
      });
    }
  });
}
