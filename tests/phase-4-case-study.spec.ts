import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { settle } from './helpers';
import { contrast } from '../src/contrast';

const url = '/work/klika2c';
const isMobile = () => test.info().project.name === 'mobile';
async function index(page: Page) {
  if (isMobile()) await page.getByRole('button', { name: 'menu' }).click();
  return page.getByRole('list', { name: 'Sections' });
}

for (const slug of ['klika2c', 'renceng', 'silma', 'onefish']) {
  test(`${slug}: no violations, sideways scroll or skipped headings`, async ({ page }) => {
    await page.goto(`/work/${slug}`);
    await settle(page);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(0);
    const levels = await page
      .locator('main :is(h1,h2,h3,h4)')
      .evaluateAll((all) => all.map((h) => Number(h.tagName[1])));
    expect(levels[0]).toBe(1);
    levels.slice(1).forEach((level, i) => expect(level - levels[i]!).toBeLessThanOrEqual(1));
  });
}

test('C1: the index replaces the bio and follows the scroll', async ({ page }) => {
  await page.goto(url);
  await expect(page.locator('.bio')).toHaveCount(0);
  await page.locator('#borrower').evaluate((el) => el.scrollIntoView());
  await expect(page.locator('.shell > aside a[data-index-link][aria-current]')).toHaveText('borrower portal');
});

test('C1: sections sit between work and playground, without contact links', async ({ page }) => {
  await page.goto(url);
  const nav = isMobile() ? page.getByRole('dialog') : page.getByRole('complementary');
  if (isMobile()) await page.getByRole('button', { name: 'menu' }).click();
  const names = await nav.getByRole('navigation', { name: 'Primary' }).getByRole('link').allInnerTexts();
  expect(names.map((name) => name.trim())).toEqual([
    'work', 'context', 'problem', 'lender portal', 'borrower portal', 'back office', 'design system', 'reflection',
    'playground', 'about',
  ]);
  await expect(nav.getByRole('link', { name: 'email' })).toHaveCount(isMobile() ? 1 : 0);
});

test('C1: nothing is active above the first section', async ({ page }) => {
  await page.goto(url);
  const active = page.locator('.shell > aside a[data-index-link][aria-current]');
  await page.locator('#context').evaluate((el) => el.scrollIntoView());
  await expect(active).toHaveText('context');
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(active).toHaveCount(0);
});

test('an index click scrolls smoothly, or instantly with reduced motion', async ({ page }) => {
  test.skip(isMobile(), 'same code, inside the menu');
  const target = page.locator('#back-office');
  const top = () => target.evaluate((el) => el.getBoundingClientRect().top);
  const click = () =>
    page.locator('.shell > aside a[data-index-link="back-office"]').evaluate((el) => {
      (el as HTMLElement).click();
      return window.scrollY;
    });
  await page.goto(url);
  expect(await click()).toBeLessThan(200); // Still near the start right after the click.
  await expect.poll(top, { timeout: 5000 }).toBeLessThan(100);
  await expect(page).toHaveURL(/#back-office$/);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/about');
  await page.goto(url);
  expect(await click()).toBeGreaterThan(1000);
});

test('C5: an index link moves focus to its section', async ({ page }) => {
  await page.goto(url);
  await (await index(page)).getByRole('link', { name: 'back office' }).click();
  await expect(page.locator('#back-office')).toBeFocused();
  await expect(page.locator('#back-office h2')).toBeInViewport();
});

test('C2: a project accent changes nav, labels and links on its page only', async ({ page }) => {
  await page.goto(url);
  const accent = 'rgb(38, 74, 156)';
  await expect(page.locator('#context .label')).toHaveCSS('color', accent);
  await expect(page.locator('a[data-section="work"]').first()).toHaveCSS('color', accent);
  await page.goto('/work/silma');
  await expect(page.locator('#context .label')).toHaveCSS('color', 'rgb(20, 72, 112)');
});

test('C3: every real media item can be enlarged and has a caption or label', async ({ page }) => {
  await page.goto(url);
  const media = page.locator('article [data-media]');
  await expect(page.locator('article [data-enlarge]')).toHaveCount(await media.count());
  for (const item of await media.all()) {
    const named = await item.evaluate(
      (el) => !!el.querySelector('.corner') || !!el.closest('figure')?.querySelector('figcaption')?.textContent,
    );
    expect(named).toBe(true);
  }
  await page.getByRole('button', { name: /^Enlarge: Experience map/ }).click();
  await expect(page.getByRole('dialog', { name: 'Enlarged media' }).getByRole('img')).toBeVisible();
});

test('a media pair sits side by side from tablet up', async ({ page }) => {
  await page.goto(url);
  const [a, b] = await page.locator('.pair figure').all();
  const [left, right] = [(await a!.boundingBox())!, (await b!.boundingBox())!];
  if (isMobile()) expect(right.y).toBeGreaterThan(left.y);
  else expect(right.y).toBe(left.y);
});

test('C4: stats are rows on mobile and columns above', async ({ page }) => {
  await page.goto(url);
  const items = await page.locator('.stats li').all();
  const boxes = await Promise.all(items.map(async (item) => (await item.boundingBox())!));
  if (isMobile()) expect(boxes[1]!.y).toBeGreaterThan(boxes[0]!.y);
  else expect(boxes[1]!.y).toBe(boxes[0]!.y);
});

test('C6: the contrast check separates good accents from bad ones', () => {
  expect(contrast('#ffffff', '#000000')).toBeCloseTo(21, 1);
  expect(contrast('#929292', '#fdfdfd')).toBeLessThan(4.5);
  expect(contrast('#264a9c', '#fdfdfd')).toBeGreaterThan(4.5);
});
