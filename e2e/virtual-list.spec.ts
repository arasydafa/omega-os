import { expect, test } from '@playwright/test';

// jsdom has no layout, so measured rows are checked in a real browser.
test('measured rows do not overlap and scrolling keeps them apart', async ({ page }) => {
  await page.goto('/components/virtual-list');
  const list = page.getByRole('list', { name: 'Notes, measured' });
  await list.scrollIntoViewIfNeeded();
  const gaps = async () =>
    list.evaluate((el) => {
      const rows = [...el.querySelectorAll('[role=listitem]')].map((r) => r.getBoundingClientRect());
      return rows.slice(1).map((r, i) => Math.round(r.top - (rows[i] as DOMRect).bottom));
    });
  await expect.poll(async () => (await gaps()).length).toBeGreaterThan(3);
  // Let the first measurements settle, then every row must start where the previous one ends.
  await page.waitForTimeout(300);
  expect((await gaps()).every((g) => g === 0)).toBe(true);
  // Rows have different heights (the notes wrap onto one to four lines).
  const heights = await list.evaluate((el) => [...el.querySelectorAll('[role=listitem]')].map((r) => Math.round(r.getBoundingClientRect().height)));
  expect(new Set(heights).size).toBeGreaterThan(1);
  // Scroll far down: still contiguous after more rows were measured.
  await list.evaluate((el) => el.scrollTo({ top: 20000 }));
  await page.waitForTimeout(300);
  await list.evaluate((el) => el.scrollBy({ top: 1 }));
  await page.waitForTimeout(300);
  expect((await gaps()).every((g) => g === 0)).toBe(true);
});
