import { expect, test } from '@playwright/test';

// jsdom cannot lay anything out, so real pointer dragging is checked in a browser.
test('a card can be dragged to another column and into an empty one', async ({ page }) => {
  await page.goto('/components/sortable-board');
  const board = page.getByRole('group', { name: 'Task board' });
  await board.scrollIntoViewIfNeeded();
  const cards = (name: string) => board.getByRole('list', { name }).locator('li[data-item]');

  await expect(cards('To do')).toHaveCount(3);
  const drag = async (handle: string, toX: number, toY: number) => {
    const box = (await board.getByRole('button', { name: handle }).boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(toX, toY, { steps: 8 });
    await page.mouse.up();
  };
  const colBox = async (title: string) => (await board.locator('section', { has: page.getByRole('heading', { name: new RegExp(title) }) }).boundingBox())!;

  // Into the (empty) Done column.
  const done = await colBox('Done');
  await drag('Reorder Write docs', done.x + done.width / 2, done.y + 60);
  await expect(cards('Done')).toHaveText(['Write docs']);
  await expect(cards('To do')).toHaveCount(2);

  // Into In progress, above its first card.
  const doing = await colBox('In progress');
  await drag('Reorder Audit colours', doing.x + doing.width / 2, doing.y + 36);
  await expect(cards('In progress')).toHaveText(['Audit colours', 'Review PR']);

  // Within a column, to the end.
  const todo = await colBox('To do');
  await drag('Reorder Fix focus ring', todo.x + todo.width / 2, todo.y + todo.height - 4);
  await expect(cards('To do')).toHaveText(['Fix focus ring']);
});
