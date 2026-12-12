import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { rememberLang } from './helpers';

const axe = (page: Page) => new AxeBuilder({ page: page as unknown as ConstructorParameters<typeof AxeBuilder>[0]['page'] });
const bg = (page: Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);

test('dark mode toggle switches colours and is remembered', async ({ page }) => {
  await rememberLang(page, 'de');
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/de/');
  const light = await bg(page);
  const btn = page.locator('[data-toggle-theme]');
  await expect(btn).toHaveAttribute('aria-pressed', 'false');
  await btn.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(btn).toHaveAttribute('aria-pressed', 'true');
  expect(await bg(page)).not.toBe(light);
  await page.goto('/en/catalogue/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('system dark preference is used when nothing is chosen', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await rememberLang(page, 'tr');
  await page.goto('/tr/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('effects toggle turns the decorative layers off and on, and is remembered', async ({ page }) => {
  await rememberLang(page, 'de');
  await page.goto('/de/', { waitUntil: 'networkidle' });
  await expect(page.locator('[data-field-canvas]')).toHaveClass(/is-on/, { timeout: 5000 });
  const btn = page.locator('[data-toggle-effects]');
  await expect(btn).toHaveAttribute('aria-pressed', 'true');
  await btn.click();
  await page.waitForLoadState('load');
  await expect(page.locator('html')).toHaveAttribute('data-effects', 'off');
  await expect(page.locator('[data-field-canvas]')).toBeHidden();
  await page.waitForTimeout(800);
  await expect(page.locator('html')).not.toHaveClass(/motion-ready/);
  await page.locator('.nav-cta').hover();
  await expect(page.locator('[data-cursor-lock]')).toBeHidden();
  await page.locator('[data-toggle-effects]').click();
  await expect(page.locator('html')).toHaveAttribute('data-effects', 'on');
  await expect(page.locator('html')).toHaveClass(/motion-ready/, { timeout: 5000 });
});

for (const path of ['/de/', '/en/catalogue/', '/tr/uygulamalar/spritie/']) {
  test(`axe in dark mode: ${path}`, async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('site.theme', 'dark');
      localStorage.setItem('site.effects', 'off');
      localStorage.setItem('site.lang', 'de');
    });
    await page.goto(path, { waitUntil: 'networkidle' });
    const r = await axe(page).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(r.violations.map((v) => `${v.id}: ${v.nodes.length}× ${v.nodes[0]?.target}`)).toEqual([]);
  });
}

test('mobile menu contains the display toggles', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await rememberLang(page, 'en');
  await page.goto('/en/');
  await page.locator('[data-menu-btn]').click();
  await expect(page.locator('#site-nav [data-toggle-theme]')).toBeVisible();
  await expect(page.locator('#site-nav [data-toggle-effects]')).toContainText('Animations');
  await ctx.close();
});
