import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { PAGES, LANGS, rememberLang } from './helpers';

/** @axe-core/playwright bundles its own playwright-core typings; the runtime API is identical. */
const axe = (page: Page) => new AxeBuilder({ page: page as unknown as ConstructorParameters<typeof AxeBuilder>[0]['page'] });

for (const [key, paths] of Object.entries(PAGES)) {
  for (const lang of LANGS) {
    test(`axe: no WCAG 2.1 A/AA violations — ${key} (${lang})`, async ({ page }) => {
      await rememberLang(page, lang);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(paths[lang], { waitUntil: 'networkidle' });
      const results = await axe(page)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      const summary = results.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length}× ${v.nodes[0]?.target.join(' ')} — ${v.help}`);
      expect(summary).toEqual([]);
    });
  }
}

test('axe: open mobile menu and language suggestion bar', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'en-US', reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto('/de/');
  await expect(page.locator('[data-lang-suggest]')).toBeVisible();
  await page.locator('[data-menu-btn]').click();
  const results = await axe(page).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
  await ctx.close();
});

test('axe: form in error state', async ({ page }) => {
  await rememberLang(page, 'tr');
  await page.goto('/tr/#contact');
  await page.locator('[data-submit]').click();
  const results = await axe(page).include('[data-form]').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
});

test('axe: home with the motion layer active (scroll states)', async ({ page }) => {
  await rememberLang(page, 'de');
  await page.goto('/de/', { waitUntil: 'networkidle' });
  await expect(page.locator('html')).toHaveClass(/motion-ready/, { timeout: 5000 });
  await page.locator('.mstep[data-step="1"]').scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  const results = await axe(page).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}× ${v.nodes[0]?.target}`)).toEqual([]);
});
