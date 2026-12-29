import { expect, test } from '@playwright/test';
import { settle } from './helpers';

const isMobile = () => test.info().project.name === 'mobile';
const url = '/work/klika2c';

test('mobile menu opens and closes like a curtain', async ({ page }) => {
  test.skip(!isMobile(), 'menu exists on mobile only');
  await page.goto('/');
  await settle(page);
  // Records how much of the panel is still clipped, once per frame.
  const record = (selector: string) =>
    page.evaluate(async (target) => {
      document.querySelector<HTMLElement>(target)!.click();
      const menu = document.querySelector('[data-menu]')!;
      const clips: number[] = [];
      const start = performance.now();
      while (performance.now() - start < 700) {
        await new Promise(requestAnimationFrame);
        const { clipPath, display } = getComputedStyle(menu);
        if (display === 'none') break;
        clips.push(parseFloat(clipPath.replace('inset(', '').split(' ')[2] ?? '0') || 0);
      }
      return clips;
    }, selector);
  const opening = await record('[data-menu-open]');
  expect(opening.filter((clip) => clip > 0 && clip < 100).length).toBeGreaterThan(5);
  expect(opening.at(-1)).toBe(0);
  const closing = await record('[data-menu-close]');
  expect(closing.filter((clip) => clip > 0 && clip < 100).length).toBeGreaterThan(5);
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('content below the fold rises in when reached', async ({ page }) => {
  await page.goto(url);
  const heading = page.locator('#reflection h2');
  await expect(heading).toHaveCSS('opacity', '0');
  await heading.scrollIntoViewIfNeeded();
  await expect(heading).toHaveCSS('opacity', '1');
  await expect(heading).not.toHaveAttribute('data-waiting');
});

test('a project fades in up as one, after a short delay', async ({ page }) => {
  await page.goto('/');
  const delays = await page
    .locator('[data-project]')
    .first()
    .locator('[data-reveal]')
    .evaluateAll((all) => all.map((el) => parseFloat(getComputedStyle(el).animationDelay)));
  expect(delays).toHaveLength(4);
  expect(delays[0]).toBeGreaterThan(0);
  expect(new Set(delays).size).toBe(1);
  // Below the fold, the media and caption are released in the same moment.
  const last = page.locator('[data-project]').last();
  const together = await last.evaluate(async (row) => {
    row.scrollIntoView({ block: 'start', behavior: 'instant' });
    const parts = [...row.querySelectorAll('[data-reveal]')];
    while (parts.every((part) => part.hasAttribute('data-waiting'))) {
      await new Promise(requestAnimationFrame);
    }
    return parts.every((part) => !part.hasAttribute('data-waiting'));
  });
  expect(together).toBe(true);
});

test('pages blend with a view transition, and the menu items keep their names', async ({ page }) => {
  await page.addInitScript(() => {
    window.addEventListener('pagereveal', (event) => {
      if ((event as PageRevealEvent).viewTransition) sessionStorage.setItem('blended', '1');
    });
  });
  await page.goto('/');
  await settle(page);
  if (isMobile()) await page.getByRole('button', { name: 'menu' }).click();
  await page.getByRole('link', { name: 'about' }).filter({ visible: true }).click();
  await expect(page).toHaveURL(/\/about$/);
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem('blended'))).toBe('1');
  if (!isMobile()) {
    const names = await page
      .locator('.shell > aside a[data-section]')
      .evaluateAll((all) => all.map((a) => getComputedStyle(a).viewTransitionName));
    expect(names).toEqual(['menu-work', 'menu-playground', 'menu-about']);
  }
});

test('Back after leaving through the menu shows the page, not the menu', async ({ page }) => {
  test.skip(!isMobile(), 'menu exists on mobile only');
  await page.goto('/');
  await page.getByRole('button', { name: 'menu' }).click();
  await page.getByRole('dialog').getByRole('link', { name: 'about' }).click();
  await expect(page).toHaveURL(/\/about$/);
  await page.goBack();
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('reduced motion: nothing waits, moves or blends', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(url);
  await expect(page.locator('[data-waiting]')).toHaveCount(0);
  await expect(page.locator('#reflection h2')).toHaveCSS('opacity', '1');
  await expect(page.locator('#reflection h2')).toHaveCSS('animation-duration', '0s');
  if (isMobile()) {
    await page.getByRole('button', { name: 'menu' }).click();
    await expect(page.getByRole('dialog')).toHaveCSS('transition-duration', /^0s/);
  }
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('no content stays hidden', async ({ page }) => {
    await page.goto(url);
    await expect(page.locator('#reflection h2')).toHaveCSS('opacity', '1');
  });
});
