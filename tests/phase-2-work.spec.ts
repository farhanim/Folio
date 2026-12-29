import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { settle } from './helpers';

const rows = (page: Page) => page.locator('[data-project]:visible');
const filter = (page: Page, name: string) =>
  page.getByRole('navigation', { name: 'Filter work' }).getByRole('link', { name });
const video = (page: Page, i = 0) => page.locator('video').nth(i);
const paused = (page: Page, i = 0) => video(page, i).evaluate((v: HTMLVideoElement) => v.paused);

test.describe('home', () => {
  test('no accessibility violations or sideways scroll', async ({ page }) => {
    await page.goto('/');
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(0);
  });

  test('H1: every project links to a page that exists', async ({ page, request }) => {
    await page.goto('/');
    const links = page.getByRole('link', { name: /, case study$/ });
    await expect(links).toHaveCount(4);
    for (const link of await links.all()) {
      expect((await request.get((await link.getAttribute('href'))!)).status()).toBe(200);
    }
  });

  test('desktop spans: full 12, pair 6 + 6, pair-wide 4 + 8, equal heights', async ({ page }) => {
    test.skip(test.info().project.name !== 'desktop');
    await page.goto('/');
    await settle(page);
    const span = (n: number) => n * 79.53 + (n - 1) * 12;
    for (const [layout, spans] of Object.entries({ full: [12], pair: [6, 6], 'pair-wide': [4, 8] })) {
      const cells = await page.locator(`.frame.${layout}`).first().locator('.cell').all();
      const boxes = await Promise.all(cells.map(async (cell) => (await cell.boundingBox())!));
      expect(boxes).toHaveLength(spans.length);
      boxes.forEach((box, i) => {
        expect(Math.abs(box.width - span(spans[i]!))).toBeLessThan(1);
        expect(box.height).toBeCloseTo(boxes[0]!.height, 1);
      });
    }
  });
});

test('H1, H2: the whole row is the link, and no control is nested in another', async ({ page }) => {
  await page.goto('/fixtures');
  await expect(page.locator('a button, button a, a a')).toHaveCount(0);
  const row = rows(page).first();
  await expect(row.getByRole('link')).toHaveCount(1);
  await expect(row.getByRole('link', { name: 'Alpha, case study', exact: true })).toBeVisible();
  const box = (await row.boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 3);
  await expect(page).toHaveURL(/\/work\/alpha$/);
});

test('H3, I3: filters show counts, update the list and URL without reloading', async ({ page }) => {
  await page.goto('/fixtures');
  await page.evaluate(() => Object.assign(window, { sameDocument: true }));
  await expect(filter(page, 'all 3')).toHaveAttribute('aria-current', 'true');
  await expect(filter(page, 'product 2')).toBeVisible();
  // No project uses it, so it is not rendered.
  await expect(filter(page, 'communication')).toHaveCount(0);

  await filter(page, 'brand 2').click();
  await expect(rows(page)).toHaveCount(2);
  await expect(page).toHaveURL(/\?focus=brand$/);
  await expect(filter(page, 'brand 2')).toHaveAttribute('aria-current', 'true');
  await expect(page.locator('[data-filter-status]')).toHaveText('2 projects');

  await page.goBack();
  await expect(rows(page)).toHaveCount(3);
  await expect(filter(page, 'all 3')).toHaveAttribute('aria-current', 'true');
  expect(await page.evaluate(() => 'sameDocument' in window)).toBe(true);
});

test('H4: a filtered URL works when opened directly', async ({ page }) => {
  await page.goto('/fixtures?focus=product');
  await expect(rows(page)).toHaveCount(2);
  await expect(filter(page, 'product 2')).toHaveAttribute('aria-current', 'true');
});

test('H6: an unknown focus shows everything', async ({ page }) => {
  await page.goto('/fixtures?focus=nonsense');
  await expect(rows(page)).toHaveCount(3);
  await expect(filter(page, 'all 3')).toHaveAttribute('aria-current', 'true');
});

test('I2: keyboard focus turns the title accent and shows the chip', async ({ page }) => {
  await page.goto('/fixtures');
  const row = rows(page).first();
  await expect(row.locator('.action')).toHaveCSS('opacity', '0');
  await row.getByRole('link').focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(row.locator('.action')).toHaveCSS('opacity', '1');
  await expect(row.getByRole('link')).toHaveCSS('color', 'rgb(20, 72, 112)');
});

test('I8: video has no src in the HTML, plays in view, pauses off screen', async ({ page, request }) => {
  expect(await (await request.get('/fixtures')).text()).not.toMatch(/<video[^>]* src=/);
  await page.goto('/fixtures');
  await expect.poll(() => paused(page)).toBe(false);
  await expect(video(page)).toHaveCSS('opacity', '1');
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  // Tall screens can show the whole test page, so push the row away first.
  await page.locator('[data-project]').first().evaluate((el) => (el.style.marginTop = '-3000px'));
  await expect.poll(() => paused(page)).toBe(true);
});

test('I9: a paused video stays paused after scrolling away and back', async ({ page }) => {
  await page.goto('/fixtures');
  await settle(page);
  await page.getByRole('button', { name: 'Pause Alpha video' }).click();
  await expect(page).toHaveURL(/\/fixtures$/);
  await expect(page.getByRole('button', { name: 'Play Alpha video' })).toBeVisible();
  // The other videos are unaffected.
  await video(page, 1).scrollIntoViewIfNeeded();
  await expect.poll(() => paused(page, 1)).toBe(false);
  const row = page.locator('[data-project]').first();
  await row.evaluate((el) => (el.style.marginTop = '-3000px'));
  await page.waitForTimeout(300);
  await row.evaluate((el) => (el.style.marginTop = ''));
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  expect(await paused(page)).toBe(true);
  await page.getByRole('button', { name: 'Play Alpha video' }).click();
  await expect.poll(() => paused(page)).toBe(false);
});

test('the pause button works with a real pointer, coming from the hovered row', async ({ page }) => {
  await page.goto('/fixtures');
  await settle(page);
  const row = rows(page).first();
  const box = (await row.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + 40);
  await page.waitForTimeout(400);
  const button = (await row.locator('[data-video-toggle]').boundingBox())!;
  await page.mouse.move(button.x + 12, button.y + 12, { steps: 8 });
  await page.mouse.down();
  await page.mouse.up();
  await expect(page).toHaveURL(/\/fixtures$/);
  await expect.poll(() => paused(page)).toBe(true);
});

test('a video that fails keeps its poster and offers play', async ({ page }) => {
  await page.goto('/fixtures');
  const failed = page.getByRole('button', { name: 'Play Gamma video 1' });
  await failed.scrollIntoViewIfNeeded();
  await expect
    .poll(() => video(page, 2).evaluate((v: HTMLVideoElement) => v.error !== null))
    .toBe(true);
  await expect(failed).toBeVisible();
  await expect(video(page, 2)).toHaveCSS('opacity', '0');
});

test('reduced motion: videos wait for the play button', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/fixtures', { waitUntil: 'networkidle' });
  expect(await paused(page)).toBe(true);
  await page.getByRole('button', { name: 'Play Alpha video' }).click();
  await expect.poll(() => paused(page)).toBe(false);
});

test('no layout shift while media loads and with a long title', async ({ page }) => {
  await page.goto('/fixtures', { waitUntil: 'networkidle' });
  const shift = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        let total = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) total += (entry as unknown as { value: number }).value;
        }).observe({ type: 'layout-shift', buffered: true });
        setTimeout(() => resolve(total), 300);
      }),
  );
  expect(shift).toBeLessThan(0.02);
  await settle(page);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('H5: every project shows, even on a filtered URL', async ({ page }) => {
    await page.goto('/fixtures?focus=brand');
    await expect(rows(page)).toHaveCount(3);
    await expect(page.getByRole('button', { name: /video/ })).toHaveCount(0);
  });
});
