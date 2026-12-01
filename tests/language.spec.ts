import { test, expect } from '@playwright/test';
import { PAGES, LANGS, dict, rememberLang } from './helpers';

test.describe('language switcher', () => {
  for (const [key, paths] of Object.entries(PAGES)) {
    for (const from of LANGS) {
      test(`${key}: ${from} → other languages lead to the equivalent page`, async ({ page }) => {
        await rememberLang(page, from);
        await page.goto(paths[from]);
        for (const to of LANGS) {
          const link = page.locator(`.lang a[data-lang-link="${to}"]`);
          await expect(link).toHaveAttribute('href', paths[to]);
          await expect(link).toHaveAttribute('hreflang', to);
        }
        await expect(page.locator(`.lang a[data-lang-link="${from}"]`)).toHaveAttribute('aria-current', 'true');
      });
    }
  }

  test('switching stores the choice and the root page honours it', async ({ page }) => {
    await page.goto('/de/impressum/');
    await page.locator('.lang a[data-lang-link="tr"]').click();
    await expect(page).toHaveURL(/\/tr\/kunye\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'tr');
    expect(await page.evaluate(() => localStorage.getItem('site.lang'))).toBe('tr');
    await page.goto('/');
    await expect(page).toHaveURL(/\/tr\/$/);
  });
});

test.describe('first visit language detection', () => {
  for (const [locale, expected] of [['en-US', 'en'], ['tr-TR', 'tr'], ['de-AT', 'de'], ['fr-FR', 'de']] as const) {
    test(`browser ${locale} → /${expected}/`, async ({ browser }) => {
      const ctx = await browser.newContext({ locale });
      const page = await ctx.newPage();
      await page.goto('/');
      await expect(page).toHaveURL(new RegExp(`/${expected}/$`));
      await ctx.close();
    });
  }

  test('suggestion bar appears in the browser language and can be dismissed', async ({ browser }) => {
    const ctx = await browser.newContext({ locale: 'tr-TR' });
    const page = await ctx.newPage();
    await page.goto('/de/datenschutz/');
    const bar = page.locator('[data-lang-suggest]');
    await expect(bar).toBeVisible();
    await expect(bar).toHaveAttribute('lang', 'tr');
    await expect(bar).toContainText(dict('tr').lang.suggest);
    await expect(bar.locator('[data-ls-switch]')).toHaveAttribute('href', '/tr/gizlilik/');
    await bar.locator('[data-ls-dismiss]').click();
    await expect(bar).toBeHidden();
    expect(await page.evaluate(() => localStorage.getItem('site.lang'))).toBe('de');
    await page.reload();
    await expect(bar).toBeHidden();
    await ctx.close();
  });

  test('accepting the suggestion switches and remembers', async ({ browser }) => {
    const ctx = await browser.newContext({ locale: 'en-GB' });
    const page = await ctx.newPage();
    await page.goto('/tr/katalog/');
    await page.locator('[data-ls-switch]').click();
    await expect(page).toHaveURL(/\/en\/catalogue\/$/);
    expect(await page.evaluate(() => localStorage.getItem('site.lang'))).toBe('en');
    await expect(page.locator('[data-lang-suggest]')).toBeHidden();
    await ctx.close();
  });

  test('no suggestion when page language matches the browser', async ({ browser }) => {
    const ctx = await browser.newContext({ locale: 'de-DE' });
    const page = await ctx.newPage();
    await page.goto('/de/');
    await page.waitForTimeout(300);
    await expect(page.locator('[data-lang-suggest]')).toBeHidden();
    await ctx.close();
  });
});
