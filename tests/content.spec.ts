import { test, expect } from '@playwright/test';
import { sitemapPaths, rememberLang, dict, LANGS, type Lang } from './helpers';
import { estimate, CALC } from '../src/lib/calc';

/** The site must not expose personal details (name, profession, location). */
test('no personal information on any page (except the legal pages)', async ({ page, request }) => {
  test.setTimeout(240_000);
  const forbidden = /Ihsan|İhsan|Bitirim|ADAS|Pforzheim|Fahrerassistenz|driver-assist|sürücü destek|Entwicklungsingenieur/i;
  const problems: string[] = [];
  const legal = /\/(impressum|legal-notice|kunye|datenschutz|privacy|gizlilik)\/$/;
  for (const path of [...sitemapPaths(), '/']) {
    if (legal.test(path)) continue;
    const html = await (await request.get(path)).text();
    const m = html.match(forbidden);
    if (m) problems.push(`${path}: "${m[0]}" …${html.slice(Math.max(0, m.index! - 60), m.index! + 40).replace(/\s+/g, ' ')}…`);
  }
  for (const og of ['/og/og-de.png', '/og/og-en.png', '/og/og-tr.png']) expect((await request.get(og)).status()).toBe(200);
  expect(problems).toEqual([]);
  // hero meta row and About section are gone
  await rememberLang(page, 'de');
  await page.goto('/de/');
  await expect(page.locator('.hero-meta, .hero-eyebrow, #about')).toHaveCount(0);
  await expect(page.locator('#hero-title')).toContainText('Ingenieurs');
});

test.describe('savings calculator', () => {
  for (const lang of LANGS) {
    test(`computes, formats and hands the result to the form (${lang})`, async ({ page }) => {
      const d = dict(lang as Lang);
      await rememberLang(page, lang as Lang);
      await page.goto(`/${lang}/`);
      const calc = page.locator('[data-calc]');
      await calc.scrollIntoViewIfNeeded();
      const intl = { de: 'de-DE', en: 'en-GB', tr: 'tr-TR' }[lang]!;
      const num = new Intl.NumberFormat(intl);

      // defaults rendered on the server
      const def = estimate(CALC.inputs.hours.value, CALC.inputs.people.value, CALC.inputs.rate.value, 900);
      await expect(calc.locator('[data-calc-res="hours"]')).toHaveText(d.calc.hoursValue.replace('{value}', num.format(def.yearHours)));

      // change inputs → results update
      await page.locator('#calc-hours').fill('10');
      await page.locator('#calc-people').fill('3');
      await page.locator('#calc-rate').fill('60');
      const r = estimate(10, 3, 60, 900);
      await expect(calc.locator('[data-calc-res="hours"]')).toHaveText(d.calc.hoursValue.replace('{value}', num.format(r.yearHours)));
      await expect(calc.locator('[data-calc-res="money"]')).toContainText(num.format(r.yearMoney));
      const weeks = r.paybackWeeks === 1 ? d.calc.weeksOne : d.calc.weeks.replace('{value}', num.format(r.paybackWeeks));
      await expect(calc.locator('[data-calc-res="payback"]')).toHaveText(weeks);
      await expect(page.locator('#calc-hours')).toHaveAttribute('aria-valuetext', d.calc.hoursValue.replace('{value}', '10'));

      // result is carried into the contact form
      await calc.locator('[data-calc-cta]').click();
      await expect(page.locator('#type-automation')).toBeChecked();
      await expect(page.locator('#f-message')).toHaveValue(new RegExp(num.format(r.yearHours).replace('.', '\\.')));
      await expect(page.locator('[data-ref]')).toHaveValue('calculator');
    });
  }

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    test('shows the default estimate', async ({ page }) => {
      await page.goto('/en/');
      const def = estimate(CALC.inputs.hours.value, CALC.inputs.people.value, CALC.inputs.rate.value, 900);
      await expect(page.locator('[data-calc-res="hours"]')).toHaveText(`${new Intl.NumberFormat('en-GB').format(def.yearHours)} h`);
      await expect(page.locator('[data-calc-cta]')).toHaveAttribute('href', /type=automation/);
    });
  });
});

test('hero answers who / what / next: lead + primary CTA + three routes visible on arrival', async ({ page }) => {
  await rememberLang(page, 'en');
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/en/');
  for (const sel of ['#hero-title', '.hero-lead', '.hero-ctas .btn--signal', '.route >> nth=2']) {
    const box = await page.locator(sel).first().boundingBox();
    expect(box && box.y + box.height <= 900, sel).toBe(true);
    // visible immediately — no entrance animation hiding it
    expect(await page.locator(sel).first().evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
  }
});

test('Spritie is the featured app with a Google Play link and localized screens', async ({ page }) => {
  for (const lang of ['de', 'en', 'tr'] as const) {
    await page.goto(`/${lang}/`);
    const card = page.locator('#apps .pcard--featured');
    await expect(card.locator('.pcard-title')).toHaveText('Spritie');
    await expect(card.locator('a[href*="play.google.com"][href*="de.spritie.app"]')).toHaveCount(1);
    await expect(card.locator('.pcard-screen')).toHaveAttribute('src', `/images/apps/spritie/${lang}-1.webp`);
  }
});
