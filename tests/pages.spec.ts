import { test, expect } from '@playwright/test';
import { sitemapPaths, watchErrors, rememberLang, type Lang } from './helpers';
import products from '../src/data/products.json' with { type: 'json' };

const paths = sitemapPaths();

test('sitemap lists every page in all three languages', () => {
  // per language: home + catalogue + imprint + privacy + one page per product (thank-you page is noindex)
  expect(paths.length).toBeGreaterThanOrEqual(3 * (4 + products.length));
  for (const l of ['de', 'en', 'tr']) expect(paths.filter((p) => p.startsWith(`/${l}/`)).length).toBe(paths.length / 3);
});

for (const path of paths) {
  test(`page loads cleanly: ${path}`, async ({ page, request }) => {
    const lang = path.split('/')[1] as Lang;
    await rememberLang(page, lang);
    const problems = watchErrors(page);
    const res = await page.goto(path, { waitUntil: 'networkidle' });
    expect(res?.status()).toBe(200);

    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page).toHaveTitle(/\S{5,}/);
    const desc = await page.locator('meta[name="description"]').getAttribute('content');
    expect(desc?.length ?? 0).toBeGreaterThan(40);
    await expect(page.locator('h1')).toHaveCount(1);

    // canonical + hreflang (3 languages + x-default), all reachable
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(new URL(canonical!).pathname).toBe(path);
    const alts = page.locator('link[rel="alternate"][hreflang]');
    await expect(alts).toHaveCount(4);
    for (const href of await alts.evaluateAll((els) => els.map((e) => (e as HTMLLinkElement).href))) {
      const r = await request.get(new URL(href).pathname);
      expect(r.status(), href).toBe(200);
    }
    // Open Graph
    const og = await page.locator('meta[property="og:image"]').getAttribute('content');
    expect((await request.get(new URL(og!).pathname)).status()).toBe(200);

    // give idle-loaded modules a moment, then assert no errors
    await page.waitForTimeout(400);
    expect(problems).toEqual([]);
  });
}

test('root page chooses a language and 404 page exists', async ({ page, request }) => {
  const res = await page.goto('/');
  expect(res?.status()).toBe(200);
  await page.waitForURL(/\/(de|en|tr)\/$/);
  const nf = await request.get('/this-page-does-not-exist/');
  expect([404, 200]).toContain(nf.status()); // preview servers may serve 404.html with 404
  const html = await (await request.get('/404.html')).text();
  expect(html).toContain('noindex');
});

test('robots.txt, sitemap.xml, manifest and icons are served', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toMatch(/Sitemap: https?:\/\/.+\/sitemap\.xml/);
  const sm = await (await request.get('/sitemap.xml')).text();
  expect(sm).toContain('xhtml:link');
  expect(sm).toContain('hreflang="x-default"');
  for (const p of ['/favicon.ico', '/favicon.svg', '/apple-touch-icon.png', '/icon-192.png', '/icon-512.png', '/site.webmanifest', '/og/og-de.png', '/og/og-en.png', '/og/og-tr.png']) {
    expect((await request.get(p)).status(), p).toBe(200);
  }
});

test('structured data is valid JSON with the expected types', async ({ page }) => {
  const types = async (path: string) => {
    await page.goto(path);
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    const all = blocks.map((b) => JSON.parse(b));
    return JSON.stringify(all);
  };
  const home = await types('/de/');
  for (const t of ['ProfessionalService', 'WebSite', 'FAQPage']) expect(home).toContain(`"@type":"${t}"`);
  expect(home).not.toContain('"@type":"Person"');
  expect(await types('/en/apps/spritie/')).toContain('"@type":"MobileApplication"');
  expect(await types('/tr/hizmetler/reporting/')).toContain('"@type":"Service"');
  expect(await types('/de/katalog/')).toContain('"@type":"BreadcrumbList"');
});
