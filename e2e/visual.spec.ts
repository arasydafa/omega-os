import { expect, test } from '@playwright/test';

// Pixel snapshots of a few docs pages, light and dark. Baselines are Linux Chromium
// renders (what CI uses); on other systems the fonts differ, so the spec is skipped there.
// To adopt intended changes see CONTRIBUTING, "Visual snapshots".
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
          // The content column only. The sidebar auto-scrolls to the active link and lands a pixel
          // apart from run to run, and the header carries the version, which changes every release.
          clip: { x: 300, y: 80, width: 940, height: 700 },
        });
      });
    }
  });
}
