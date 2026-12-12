import { test, expect, type Page } from '@playwright/test';
import { rememberLang, dict, LANGS } from './helpers';
import products from '../src/data/products.json' with { type: 'json' };

const visibleCards = (page: Page) => page.locator('[data-card]:visible');

test.describe('catalogue filter', () => {
  for (const lang of LANGS) {
    test(`category + status filtering works (${lang})`, async ({ page }) => {
      const d = dict(lang);
      const path = { de: '/de/katalog/', en: '/en/catalogue/', tr: '/tr/katalog/' }[lang];
      await rememberLang(page, lang);
      await page.goto(path);
      await expect(visibleCards(page)).toHaveCount(products.length);

      for (const cat of ['apps', 'web', 'automation', 'ai', 'training', 'digital']) {
        await page.locator(`label[for="cat-${cat}"]`).click();
        const expected = products.filter((p) => p.category === cat).length;
        await expect(visibleCards(page)).toHaveCount(expected);
        for (const c of await visibleCards(page).all()) await expect(c).toHaveAttribute('data-cat', cat);
        const countText = expected === 1 ? d.catalog.countOne : d.catalog.count.replace('{count}', String(expected));
        await expect(page.locator('[data-filter-count]')).toHaveText(countText);
        expect(new URL(page.url()).searchParams.get('cat')).toBe(cat);
      }

      // combination: apps + beta
      await page.locator('label[for="cat-apps"]').click();
      await page.locator('label[for="st-beta"]').click();
      const both = products.filter((p) => p.category === 'apps' && p.status === 'beta').length;
      await expect(visibleCards(page)).toHaveCount(both);

      // empty combination → empty state + reset
      await page.locator('label[for="cat-web"]').click();
      await page.locator('label[for="st-soon"]').click();
      await expect(visibleCards(page)).toHaveCount(0);
      await expect(page.locator('[data-filter-empty]')).toBeVisible();
      await expect(page.locator('[data-filter-empty]')).toContainText(d.catalog.empty);
      await page.locator('[data-filter-reset]').click();
      await expect(visibleCards(page)).toHaveCount(products.length);
      await expect(page.locator('[data-filter-empty]')).toBeHidden();
      expect(new URL(page.url()).search).toBe('');
    });
  }

  test('deep link preselects filters', async ({ page }) => {
    await rememberLang(page, 'en');
    await page.goto('/en/catalogue/?cat=automation&status=live');
    await expect(page.locator('#cat-automation')).toBeChecked();
    await expect(page.locator('#st-live')).toBeChecked();
    await expect(visibleCards(page)).toHaveCount(products.filter((p) => p.category === 'automation' && p.status === 'live').length);
  });

  test('keyboard can operate the filter', async ({ page }) => {
    await rememberLang(page, 'de');
    await page.goto('/de/katalog/');
    await page.locator('#cat-all').focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#cat-apps')).toBeChecked();
    await expect(visibleCards(page)).toHaveCount(products.filter((p) => p.category === 'apps').length);
  });
});

test('home: app platform filter', async ({ page }) => {
  await rememberLang(page, 'de');
  await page.goto('/de/#apps');
  const apps = products.filter((p) => p.category === 'apps');
  const cards = page.locator('.apps-grid [data-card]:visible');
  await expect(cards).toHaveCount(apps.length);
  const used = ['android', 'ios', 'web'].filter((pf) => apps.some((a) => (a.platforms ?? []).includes(pf)));
  // The filter is only rendered when it can actually narrow the list.
  if (apps.length < 2 || used.length < 2) {
    await expect(page.locator('#pf-all')).toHaveCount(0);
    return;
  }
  for (const pf of used) {
    await page.locator(`label[for="pf-${pf}"]`).click();
    await expect(cards).toHaveCount(apps.filter((a) => (a.platforms ?? []).includes(pf)).length);
    for (const c of await cards.all()) expect((await c.getAttribute('data-platforms'))!.split(' ')).toContain(pf);
  }
  await page.locator('label[for="pf-all"]').click();
  await expect(cards).toHaveCount(apps.length);
});
