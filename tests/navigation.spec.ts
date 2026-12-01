import { test, expect } from '@playwright/test';
import { rememberLang, dict } from './helpers';

test('skip link moves focus to the main content', async ({ page }) => {
  await rememberLang(page, 'de');
  await page.goto('/de/');
  await page.keyboard.press('Tab');
  const skip = page.locator('.skip-link');
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
});

test('focus is always visible on interactive elements', async ({ page }) => {
  await rememberLang(page, 'en');
  await page.goto('/en/');
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab');
    const outline = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      const cs = getComputedStyle(el);
      return { tag: el.tagName, style: cs.outlineStyle, width: parseFloat(cs.outlineWidth) };
    });
    expect(outline.style, `${outline.tag} #${i}`).not.toBe('none');
    expect(outline.width).toBeGreaterThanOrEqual(2);
  }
});

test('mobile menu: opens, traps the page, closes with Escape', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only');
  await rememberLang(page, 'tr');
  await page.goto('/tr/');
  const btn = page.locator('[data-menu-btn]');
  await expect(btn).toBeVisible();
  await expect(btn).toHaveAttribute('aria-expanded', 'false');
  await btn.click();
  await expect(btn).toHaveAttribute('aria-expanded', 'true');
  await expect(btn).toHaveAccessibleName(dict('tr').a11y.menuClose);
  const firstLink = page.locator('#site-nav a').first();
  await expect(firstLink).toBeVisible();
  await expect(firstLink).toBeFocused();
  expect(await page.locator('main').evaluate((m) => (m as HTMLElement).inert)).toBe(true);
  await page.keyboard.press('Escape');
  await expect(btn).toHaveAttribute('aria-expanded', 'false');
  await expect(btn).toBeFocused();
  // navigating via the menu closes it
  await btn.click();
  await page.locator('#site-nav a[data-section="automation"]').click();
  await expect(btn).toHaveAttribute('aria-expanded', 'false');
  await expect(page).toHaveURL(/#automation$/);
});

test('desktop nav highlights the section in view', async ({ page, isMobile }) => {
  test.skip(!!isMobile, 'desktop only');
  await rememberLang(page, 'de');
  await page.goto('/de/');
  await page.locator('#websites').scrollIntoViewIfNeeded();
  await page.evaluate(() => document.getElementById('websites')!.scrollIntoView({ block: 'start' }));
  await expect(page.locator('.nav-link[data-section="websites"]')).toHaveClass(/is-active/);
});
