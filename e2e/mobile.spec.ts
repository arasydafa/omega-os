import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

// Every docs route on a phone-sized touch viewport: the page must not scroll sideways.
// (A real device is still the final word; this catches layout that cannot fit a narrow screen.)
const router = readFileSync('apps/demo/src/router.tsx', 'utf8');
const ROUTES = [...router.matchAll(/^\s*\['([a-z0-9/-]+)',\s*'[A-Za-z/]+'\]/gm)].map((m) => `/${m[1]}`);

test.use({ viewport: { width: 375, height: 700 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });

for (const route of ROUTES) {
  test(`no sideways page scroll: ${route}`, async ({ page }) => {
    await page.goto(route);
    await page.locator('h1').first().waitFor();
    await page.waitForTimeout(300);
    const over = await page.evaluate(() => {
      const doc = document.documentElement;
      const wide = [...document.querySelectorAll('body *')]
        .filter((el) => el.getBoundingClientRect().right > window.innerWidth + 1 && !el.closest('[class*="overflow-"]'))
        .slice(0, 3)
        .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)}`);
      return { scrollWidth: doc.scrollWidth, width: window.innerWidth, wide };
    });
    expect(over.scrollWidth, `widest offenders: ${over.wide.join(' | ')}`).toBeLessThanOrEqual(over.width);
  });
}
