import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const columns: Record<string, number> = { mobile: 4, tablet: 11, desktop: 15 };

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('colour tokens reach the page', async ({ page }) => {
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(253, 253, 253)');
  await expect(page.locator('body')).toHaveCSS('color', 'rgb(92, 92, 92)');
});

test('grid has the right number of columns and no sideways scroll', async ({ page }, info) => {
  const tracks = await page
    .locator('.shell')
    .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
  expect(tracks).toBe(columns[info.project.name]);

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0); // Negative when a scrollbar gutter is reserved.
});

test('all three font faces load, self-hosted', async ({ page }) => {
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts]
      .filter((face) => face.status === 'loaded')
      .map((face) => face.family.replaceAll('"', ''));
  });
  expect(new Set(loaded)).toEqual(
    new Set(['Newsreader Numerals', 'Newsreader Variable', 'Hanken Grotesk Variable']),
  );
});

test('digits in sans text render in the serif', async ({ page }) => {
  const widths = await page.evaluate(async () => {
    await document.fonts.ready;
    const measure = (family: string) => {
      const span = document.createElement('span');
      span.textContent = '0123456789';
      span.style.cssText = `position:absolute;font:400 100px ${family}`;
      document.body.append(span);
      const { width } = span.getBoundingClientRect();
      span.remove();
      return width;
    };
    return {
      ui: measure('var(--font-ui)'),
      serif: measure("'Newsreader Variable'"),
      sans: measure("'Hanken Grotesk Variable'"),
    };
  });
  expect(widths.ui).toBeCloseTo(widths.serif, 1);
  expect(Math.abs(widths.ui - widths.sans)).toBeGreaterThan(1);
});

test('no accessibility violations', async ({ page }) => {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);
});
