import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/about');
});

test('no accessibility violations or sideways scroll', async ({ page }) => {
  await page.waitForTimeout(1200); // Tiles have settled.
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(0);
});

test('A1, A2, A5, I11: hover activates an object, and it stays active', async ({ page }) => {
  const panel = page.locator('[data-board-panel]');
  await expect(panel).toHaveAttribute('role', 'status');
  await expect(panel).toContainText('12 items');
  const seventh = page.locator('[data-object]').nth(6);
  await seventh.hover();
  await expect(panel).toContainText('07 / 12');
  await expect(seventh).toHaveAttribute('aria-pressed', 'true');
  await page.mouse.move(0, 0);
  await expect(panel).toContainText('07 / 12');
  await page.locator('[data-object]').nth(1).focus();
  await expect(panel).toContainText('02 / 12');
  await expect(page.locator('[data-object][aria-pressed="true"]')).toHaveCount(1);
});

test('A4: a long story never moves the grid', async ({ page }) => {
  const last = page.locator('[data-object]').last();
  await page.waitForTimeout(1200);
  const before = await last.boundingBox();
  await page.locator('[data-object]').first().evaluate((el) => (el.dataset.story = 'word '.repeat(400)));
  await page.locator('[data-object]').first().focus();
  await expect(page.locator('[data-board-panel]')).toContainText('word word');
  const after = await last.boundingBox();
  expect(after!.height).toBe(before!.height);
  expect(after!.y + (await page.evaluate(() => window.scrollY))).toBeCloseTo(before!.y, 1);
});

test('desktop board matches the design system layout', async ({ page }) => {
  test.skip(test.info().project.name !== 'desktop');
  await page.waitForTimeout(1200);
  const box = async (selector: string) => (await page.locator(selector).boundingBox())!;
  const panel = await box('[data-board-panel]');
  const tenth = await box('[data-object]:nth-child(11)');
  expect(panel.height).toBeCloseTo(187 * 2 + 12, 0);
  expect(tenth.y).toBeCloseTo(panel.y, 0);
  expect(tenth.width).toBeCloseTo(panel.width, 0);
});

test.describe('touch', () => {
  test.use({ hasTouch: true, isMobile: true });
  test('A3: says Tap on touch screens, and a tap works', async ({ page }) => {
    const panel = page.locator('[data-board-panel]');
    await expect(panel.getByText('Tap', { exact: true })).toBeVisible();
    await expect(panel.getByText('Hover', { exact: true })).toBeHidden();
    await page.locator('[data-object]').nth(2).tap();
    await expect(panel).toContainText('03 / 12');
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('all stories are readable', async ({ page }) => {
    await expect(page.locator('.stories li')).toHaveCount(12);
  });
});
