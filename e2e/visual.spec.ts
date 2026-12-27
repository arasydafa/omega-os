import { expect, test } from '@playwright/test';

// Pixel snapshots of a few docs pages, light and dark. Baselines are Linux Chromium
// renders (what CI uses); on other systems the fonts differ, so the spec is skipped there.
// Update them with: npm run test:visual:update (runs in the official Playwright image).
test.skip(process.platform !== 'linux', 'Baselines are Linux renders');

const PAGES = [
  'components/button',
  'components/badge',
  'components/alert',
  'components/card',
  'components/tabs',
  'components/table',
  'components/switch',
  'components/progress',
  'components/tag',
  'components/stepper',
  'components/pagination',
  'components/input',
  'components/hover-card',
  'components/resizable-panels',
  'components/sortable-list',
  'components/charts/bar',
];

for (const theme of ['light', 'dark'] as const) {
  test.describe(`visual, ${theme}`, () => {
    test.use({ colorScheme: theme, reducedMotion: 'reduce', viewport: { width: 1280, height: 800 } });
    for (const route of PAGES) {
      test(route, async ({ page }) => {
        await page.addInitScript((t) => localStorage.setItem('omega-theme', t), theme);
        await page.goto(`/${route}`);
        await page.locator('h1').first().waitFor();
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(400);
        await expect(page).toHaveScreenshot(`${route.replace(/\//g, '-')}-${theme}.png`, {
          animations: 'disabled',
          caret: 'hide',
          maxDiffPixelRatio: 0.002,
          // The version badge changes on every release.
          mask: [page.getByText(/^v\d+\.\d+\.\d+$/)],
        });
      });
    }
  });
}
