import { test, expect } from '@playwright/test';
import { PAGES, rememberLang } from './helpers';
import products from '../src/data/products.json' with { type: 'json' };

const APP_COUNT = products.filter((p) => p.category === 'apps').length;

test.describe('prefers-reduced-motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('motion layer stays off and all content is visible', async ({ page }) => {
    await rememberLang(page, 'de');
    await page.goto('/de/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);
    expect(await page.evaluate(() => document.documentElement.classList.contains('motion-ready'))).toBe(false);
    expect(await page.evaluate(() => document.documentElement.classList.contains('lenis'))).toBe(false);
    // nothing is hidden by entrance animations
    const hidden = await page.evaluate(() =>
      [...document.querySelectorAll('main section *')]
        .filter((el) => {
          const cs = getComputedStyle(el);
          const r = el.getBoundingClientRect();
          if (el.matches('input[type="radio"], input[type="checkbox"]')) return false; // visually replaced by their labels
          return r.width > 0 && (parseFloat(cs.opacity) < 0.5 || cs.clipPath.includes('inset(0% 0% 100%')) && !el.closest('[aria-hidden="true"], .morph-dim');
        })
        .map((el) => el.className),
    );
    expect(hidden).toEqual([]);
    // cursor lock never activates
    await page.mouse.move(400, 300);
    await page.locator('.route').first().hover();
    await expect(page.locator('[data-cursor-lock]')).not.toHaveClass(/is-on/);
  });
});

test.describe('with motion', () => {
  test('motion layer, field canvas, cursor lock and morph work', async ({ page }) => {
    await rememberLang(page, 'en');
    await page.goto('/en/', { waitUntil: 'networkidle' });
    await expect(page.locator('html')).toHaveClass(/motion-ready/, { timeout: 5000 });
    await expect(page.locator('[data-field-canvas]')).toHaveClass(/is-on/);
    // canvas actually draws something
    const painted = await page.locator('[data-field-canvas]').evaluate((c: HTMLCanvasElement) => {
      const data = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
      let n = 0;
      for (let i = 3; i < data.length; i += 4 * 50) if (data[i] > 0) n++;
      return n;
    });
    expect(painted).toBeGreaterThan(20);
    // target lock snaps to a hovered button — without any size label
    const cta = page.locator('.nav-cta');
    await cta.hover();
    await expect(page.locator('[data-cursor-lock]')).toHaveClass(/is-on/);
    await expect(page.locator('[data-cursor-lock]')).toHaveText('');
    // morph: the illustration re-arranges from phone to website to workflow while scrolling
    const svg = page.locator('[data-morph-svg]');
    await expect(svg.locator('.flat-parts rect').first()).toBeAttached();
    const fills = () => svg.locator('.flat-parts rect').evaluateAll((ps) => ps.map((p) => `${p.getAttribute('fill')}@${p.getAttribute('x')}`).join());
    const before = await fills();
    await page.locator('.mstep[data-step="2"]').scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, 400);
    await page.waitForTimeout(1500);
    expect(await fills()).not.toBe(before);
    await expect(page.locator('.mstep[data-step="2"]')).toHaveClass(/is-active/);
  });
});

test.describe('JavaScript disabled', () => {
  test.use({ javaScriptEnabled: false });

  for (const [key, paths] of Object.entries(PAGES)) {
    test(`content is accessible without JS: ${key}`, async ({ page }) => {
      await page.goto(paths.de);
      await expect(page.locator('html')).toHaveClass(/no-js/);
      await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('main')).not.toBeEmpty();
      // navigation is reachable without the JS menu
      await expect(page.locator('#site-nav a').first()).toBeVisible();
    });
  }

  test('catalogue filter works with pure CSS', async ({ page }) => {
    await page.goto('/en/catalogue/');
    await page.locator('label[for="cat-apps"]').click();
    const visible = await page.locator('[data-card]:visible').count();
    expect(visible).toBe(APP_COUNT);
  });

  test('FAQ opens and the form posts natively', async ({ page }) => {
    await page.goto('/tr/');
    const first = page.locator('details.qa').first();
    await first.locator('summary').click();
    await expect(first).toHaveAttribute('open', '');
    const form = page.locator('[data-form]');
    await expect(form).toHaveAttribute('method', 'POST');
    await expect(form).toHaveAttribute('action', /formspree\.io/);
    await expect(page.locator('#f-email')).toHaveAttribute('required', '');
  });

  test('root page offers a language choice', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.choices a')).toHaveCount(3);
  });
});

test('illustrations are server-rendered (no JS) for every step', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto('/de/');
  const svgs = page.locator('.mstep-svg');
  await expect(svgs).toHaveCount(3);
  for (const s of await svgs.all()) {
    await expect(s).toBeVisible();
    expect(await s.locator('.flat-parts rect').count()).toBeGreaterThan(15);
  }
  await ctx.close();
});
