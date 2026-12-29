import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { settle } from './helpers';

const isMobile = () => test.info().project.name === 'mobile';

/** The visible nav: the sidebar, or the menu on mobile. */
async function openNav(page: Page) {
  if (!isMobile()) return page.getByRole('complementary');
  await page.getByRole('button', { name: 'menu' }).click();
  return page.getByRole('dialog');
}

test('main starts at 307px and is 1086px wide on a 1425px page', async ({ page }) => {
  // A 1440px window minus the 15px scrollbar gutter is a 1425px page.
  await page.setViewportSize({ width: 1440, height: 900 });

  await page.goto('/');
  const box = await page.locator('main').boundingBox();
  expect(Math.round(box!.x)).toBe(307);
  expect(Math.round(box!.width)).toBe(1086);
});

test('top bar has the specified height and sticks', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => window.scrollTo(0, 600));
  const box = await page.locator('.top-bar').boundingBox();
  expect(box!.height).toBe(isMobile() ? 37 : 52);
  expect(box!.y).toBe(0);
});

for (const path of ['/', '/about']) {
  test(`G1: skip link is first and works on ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'skip to content' });
    await expect(skip).toBeFocused();
    await expect(skip).toHaveCSS('opacity', '1');
    await page.keyboard.press('Enter');
    await expect(page.locator('#content')).toBeFocused();
  });

  test(`no accessibility violations or sideways scroll on ${path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' }); // Check the settled page, not mid-animation.
    await page.goto(path);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(0);
  });
}

test('G2: active item uses accent and weight without changing size', async ({ page }) => {
  await page.goto('/about');
  const nav = await openNav(page);
  const about = nav.getByRole('link', { name: 'about' });
  await expect(about).toHaveCSS('color', 'rgb(20, 72, 112)');
  await expect(about).toHaveCSS('font-weight', '600');
  const active = await about.boundingBox();
  await about.evaluate((el) => el.removeAttribute('aria-current'));
  await expect(about).toHaveCSS('font-weight', '400');
  expect((await about.boundingBox())!.width).toBe(active!.width);
});

test('G3: active item and label follow the scroll', async ({ page }) => {
  await page.goto('/');
  const label = page.locator('[data-section-label]');
  const current = page.locator('.shell > aside a[aria-current]');
  await expect(label).toHaveText('work');
  await page.locator('#playground').evaluate((el) => el.scrollIntoView());
  await expect(label).toHaveText('playground');
  await expect(current).toHaveText('playground');
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(label).toHaveText('work');
});

test('G4: clock shows Indonesia time, ticks, and keeps its width', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-28T14:59:30Z') });
  await page.goto('/');
  const nav = await openNav(page);
  const clock = nav.locator('.clock');
  await expect(clock).toHaveText('9:59pm, indonesia');
  const before = await clock.boundingBox();
  await page.clock.runFor(31_000);
  await expect(clock).toHaveText('10:00pm, indonesia');
  expect((await clock.boundingBox())!.width).toBe(before!.width);
});

test('G5: email copies the address, then resets', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  const nav = await openNav(page);
  await nav.getByRole('link', { name: 'email' }).click();
  await expect(nav.getByRole('link', { name: 'copied' })).toBeVisible();
  await expect(nav.getByRole('status')).toHaveText('Email address copied');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('@');
  await expect(nav.getByRole('link', { name: 'email' })).toBeVisible({ timeout: 3000 });
});

test('G5: a blocked clipboard falls back to mailto', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('blocked'));
  });
  await page.goto('/');
  const nav = await openNav(page);
  const mailto = page.waitForEvent('request', (r) => r.url().startsWith('mailto:'));
  await nav.getByRole('link', { name: 'email' }).click();
  await mailto;
});

test('G6: external links open a new tab and say so', async ({ page }) => {
  await page.goto('/');
  const nav = await openNav(page);
  for (const name of ['linkedin', 'resume']) {
    const link = nav.getByRole('link', { name: `${name} (opens another site)` });
    await expect(link).toHaveAttribute('target', '_blank');
  }
});

test('G7 and I7: button and Ctrl+G toggle one band per column', async ({ page }) => {
  await page.goto('/');
  const button = page.getByRole('button', { name: 'see grid' });
  const overlay = page.locator('[data-grid-overlay]');
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  const bands = overlay.locator('span:visible');
  await expect(bands).toHaveCount({ mobile: 4, tablet: 11, desktop: 15 }[test.info().project.name]!);
  await expect(bands.last()).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
  await page.keyboard.press('Control+g');
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  await expect(overlay).not.toHaveAttribute('data-visible');
});

test('I7: overlay is instant with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const last = page.locator('[data-grid-overlay] span').last();
  await expect(last).toHaveCSS('transition-duration', '0s');
  await expect(last).toHaveCSS('transition-delay', '0s');
});

test('mobile menu: focus stays inside, Esc and links close it', async ({ page }) => {
  test.skip(!isMobile(), 'menu exists on mobile only');
  await page.goto('/');
  const opener = page.getByRole('button', { name: 'menu' });
  await opener.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('button', { name: 'close' })).toBeFocused();
  await settle(page);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab');
    // Focus may pass through the browser's own controls (body), never the page behind.
    expect(
      await page.evaluate(
        () => document.activeElement === document.body || !!document.activeElement?.closest('dialog'),
      ),
    ).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();

  await opener.click();
  await dialog.getByRole('link', { name: 'playground' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.locator('[data-section-label]')).toHaveText('playground');
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('navigation and contact links are visible', async ({ page }) => {
    await page.goto('/');
    const sidebar = page.getByRole('complementary');
    for (const name of ['work', 'playground', 'about', 'email']) {
      await expect(sidebar.getByRole('link', { name, exact: true })).toBeVisible();
    }
    await expect(page.getByRole('button', { name: 'see grid' })).toBeHidden();
  });
});

test('text grows on wide windows, up to 1.4 times', async ({ page }) => {
  test.skip(test.info().project.name !== 'desktop', 'sets its own window size');
  await page.goto('/');
  for (const [width, size] of [[1440, 13], [1920, 16.5], [2560, 18.2]] as const) {
    await page.setViewportSize({ width, height: 1000 });
    const actual = await page.evaluate(() => parseFloat(getComputedStyle(document.body).fontSize));
    expect(actual).toBeCloseTo(size, 1);
    const extra = () => document.documentElement.scrollWidth - document.documentElement.clientWidth;
    expect(await page.evaluate(extra)).toBeLessThanOrEqual(0);
  }
});
