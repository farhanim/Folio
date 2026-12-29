import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { settle } from './helpers';

const preview = (page: Page) => page.getByRole('dialog', { name: 'Playground preview' });
const tile = (page: Page, name: string) => page.locator('#playground').getByRole('link', { name });

test('grid has 3, 2 or 1 columns of square tiles', async ({ page }) => {
  await page.goto('/');
  const list = page.locator('#playground ul').first();
  const columns = await list.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
  expect(columns).toBe({ mobile: 1, tablet: 2, desktop: 3 }[test.info().project.name]);
  const box = (await list.locator('.square').first().boundingBox())!;
  expect(box.width).toBeCloseTo(box.height, 0);
});

test('P1: focus shows type tags and the quick look chip', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-project] a').last().focus();
  await page.keyboard.press('Tab');
  const first = page.locator('#playground li').first();
  await expect(first.getByRole('link')).toBeFocused();
  await expect(first.locator('.action')).toHaveCSS('opacity', '1');
  await expect(first.locator('.types')).toHaveCSS('opacity', '1');
});

test('P2, P3, I4, I5: preview opens, steps with keys and buttons, and returns focus', async ({ page }) => {
  await page.goto('/');
  await tile(page, 'IPL Kavling Tools').click();
  await expect(page).toHaveURL(/#pg-ipl-kavling-tools$/);
  await expect(preview(page).getByRole('heading', { name: 'IPL Kavling Tools' })).toBeFocused();
  await expect(preview(page)).toHaveCSS('opacity', '1');
  await settle(page);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  if (test.info().project.name !== 'mobile') {
    const main = (await page.locator('main').boundingBox())!;
    const box = (await preview(page).boundingBox())!;
    expect(box.x).toBeGreaterThan(main.x - 12);
    await expect(page.getByRole('complementary').getByRole('link', { name: 'about' })).toBeVisible();
  }

  await page.keyboard.press('ArrowRight');
  await expect(preview(page).getByRole('heading', { name: 'Cyclone Coffee Ops' })).toBeVisible();
  await page.keyboard.press('ArrowLeft');
  await preview(page).getByRole('button', { name: 'Previous' }).click();
  await expect(page).toHaveURL(/#pg-derkei-security$/);
  await expect(preview(page).getByRole('status')).toHaveText('Derkei Security, 6 of 6');

  await page.keyboard.press('Escape');
  await expect(preview(page)).toBeHidden();
  await expect(tile(page, 'Derkei Security')).toBeFocused();
  await expect(page).not.toHaveURL(/#pg-/);
});

test('I13: Back closes the preview before leaving the page', async ({ page }) => {
  await page.goto('/about');
  await page.goto('/');
  await tile(page, 'Kee Platforms').click();
  await page.keyboard.press('ArrowRight');
  await page.goBack();
  await expect(preview(page)).toBeHidden();
  await expect(page).toHaveURL(/:\d+\/$/);
  await page.goForward();
  await expect(preview(page)).toBeVisible();
});

test('a #pg- link opens directly, and a bad one is ignored', async ({ page }) => {
  await page.goto('/#pg-pendar-cahaya');
  await expect(preview(page).getByRole('heading', { name: 'Pendar Cahaya' })).toBeVisible();
  await preview(page).getByRole('button', { name: 'close' }).click();
  await expect(preview(page)).toBeHidden();
  await page.goto('/about');
  await page.goto('/#pg-nonsense');
  await expect(preview(page)).toBeHidden();
});

test('a sidebar link closes the preview', async ({ page }) => {
  test.skip(test.info().project.name === 'mobile', 'the preview covers everything on mobile');
  await page.goto('/#pg-pendar-cahaya');
  await page.getByRole('complementary').getByRole('link', { name: 'work' }).click();
  await expect(preview(page)).toBeHidden();
  await expect(page.locator('[data-project]').first()).toBeInViewport();
});

test('P4, I6: Esc closes the lightbox first, then the preview', async ({ page }) => {
  await page.goto('/#pg-ipl-kavling-tools');
  const trigger = preview(page).getByRole('button', { name: /^Enlarge/ }).first();
  await trigger.click();
  const lightbox = page.getByRole('dialog', { name: 'Enlarged media' });
  await expect(lightbox.getByRole('img')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(page).toHaveURL(/#pg-ipl-kavling-tools$/);
  await page.keyboard.press('Escape');
  await expect(lightbox).toBeHidden();
  await expect(preview(page)).toBeVisible();
  await expect(trigger).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(preview(page)).toBeHidden();
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('tiles link to their image', async ({ page, request }) => {
    await page.goto('/');
    const href = await tile(page, 'IPL Kavling Tools').getAttribute('href');
    expect((await request.get(href!)).headers()['content-type']).toContain('image/');
  });
});
