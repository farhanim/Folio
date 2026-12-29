import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { settle } from './helpers';

const pages = ['/', '/about', '/work/klika2c', '/work/silma'];

test('I1: loader plays once per session, within 900ms', async ({ page }) => {
  await page.goto('/');
  const loader = page.locator('.loader');
  await expect(loader).toHaveCSS('display', 'grid');
  await expect(loader).toBeHidden({ timeout: 1500 });
  const total = await loader.evaluate((el) => {
    const s = getComputedStyle(el);
    return parseFloat(s.animationDelay) + parseFloat(s.animationDuration);
  });
  expect(total).toBeLessThanOrEqual(0.9);
  await page.goto('/about');
  await expect(loader).toHaveCSS('display', 'none');
});

test('I12: sound starts off, and the choice is remembered', async ({ page }) => {
  test.skip(test.info().project.name === 'mobile', 'same code, inside the menu');
  await page.goto('/');
  const toggle = page.getByRole('complementary').locator('[data-sound-toggle]');
  await expect(toggle).toHaveText('sound off');
  await toggle.click();
  await expect(toggle).toHaveText('sound on');
  await page.reload();
  await expect(toggle).toHaveText('sound on');
});

test('blocked storage: loader plays each time, sound is off, no errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() => {
    for (const name of ['localStorage', 'sessionStorage']) {
      Object.defineProperty(window, name, {
        get() {
          throw new DOMException('blocked', 'SecurityError');
        },
      });
    }
  });
  await page.goto('/');
  await page.goto('/about');
  await expect(page.locator('.loader')).toHaveCSS('display', 'grid');
  await expect(page.locator('[data-sound-toggle]').first()).toHaveText('sound off');
  expect(errors).toEqual([]);
});

test('reduced motion: loader and board entrance are instant', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/about');
  await expect(page.locator('.loader')).toHaveCSS('display', 'none');
  await expect(page.locator('[data-object]').last()).toHaveCSS('animation-duration', '0s');
  await expect(page.locator('[data-object]').last()).toHaveCSS('animation-delay', '0s');
});

test('404 offers work and about', async ({ page }) => {
  const response = await page.goto('/nothing-here');
  expect(response!.status()).toBe(404);
  await expect(page.locator('#content').getByRole('link', { name: 'work' })).toBeVisible();
  await expect(page.locator('#content').getByRole('link', { name: 'about' })).toBeVisible();
  await settle(page);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test('SEO: unique titles and descriptions, share images, sitemap, robots, Person data', async ({
  page,
  request,
}) => {
  const seen = new Set<string>();
  for (const path of pages) {
    await page.goto(path);
    seen.add(await page.title());
    seen.add((await page.locator('meta[name="description"]').getAttribute('content'))!);
    const image = new URL((await page.locator('meta[property="og:image"]').getAttribute('content'))!);
    expect((await request.get(image.pathname)).status()).toBe(200);
    expect(await page.locator('link[rel="canonical"]').getAttribute('href')).toContain(path);
  }
  expect(seen.size).toBe(pages.length * 2);
  await page.goto('/about');
  const data = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(data['@type']).toBe('Person');
  expect(await (await request.get('/robots.txt')).text()).toContain('sitemap-index.xml');
  expect((await request.get('/sitemap-index.xml')).status()).toBe(200);
});
