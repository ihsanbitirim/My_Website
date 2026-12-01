import { test, expect } from '@playwright/test';
import { sitemapPaths, rememberLang, type Lang } from './helpers';
import { foreignHits } from '../scripts/lib/lang-markers.mjs';

/** Rendered-text check: every visible string on every page is in the page's language. */
test('no untranslated or foreign-language text on any page', async ({ page }) => {
  test.setTimeout(240_000);
  const problems: string[] = [];
  for (const path of sitemapPaths()) {
    const lang = path.split('/')[1] as Lang;
    await rememberLang(page, lang);
    await page.goto(path);
    const chunks = await page.evaluate((pageLang) => {
      const out: string[] = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let n: Node | null;
      while ((n = walker.nextNode())) {
        const el = n.parentElement!;
        if (el.closest('script, style, [aria-hidden="true"], .hp, [hidden]')) continue;
        const langEl = el.closest('[lang]');
        if (langEl && langEl.getAttribute('lang') !== pageLang) continue; // e.g. language switcher labels
        const t = n.textContent!.trim();
        if (t) out.push(t);
      }
      // attributes users perceive (placeholders, aria-labels, alt texts)
      document.querySelectorAll('[placeholder], [aria-label], img[alt]').forEach((e) => {
        if (e.closest('[lang]')?.getAttribute('lang') !== pageLang) return;
        for (const a of ['placeholder', 'aria-label', 'alt']) {
          const v = e.getAttribute(a);
          if (v) out.push(v);
        }
      });
      return out;
    }, lang);
    for (const text of chunks) {
      if (/\{[a-z]+\}|undefined|NaN|\[object/.test(text)) problems.push(`${path}: unresolved value "${text}"`);
      for (const hit of foreignHits(text, lang)) problems.push(`${path}: ${hit} → "${text.slice(0, 80)}"`);
    }
    // meta tags
    for (const sel of ['title', 'meta[name="description"]', 'meta[property="og:title"]']) {
      const v = sel === 'title' ? await page.title() : await page.locator(sel).getAttribute('content');
      for (const hit of foreignHits(v ?? '', lang)) problems.push(`${path} ${sel}: ${hit}`);
    }
  }
  expect(problems).toEqual([]);
});

test('Turkish and German special characters render with the web font', async ({ page }) => {
  await rememberLang(page, 'tr');
  await page.goto('/tr/');
  await page.evaluate(() => document.fonts.ready);
  const loaded = await page.evaluate(async () => {
    const sample = 'çÇğĞıİöÖşŞüÜäÄßẞ';
    const ok = await document.fonts.load(`600 40px Archivo`, sample);
    const mono = await document.fonts.load(`400 14px "IBM Plex Mono"`, sample);
    return {
      archivo: ok.length > 0 && document.fonts.check(`600 40px Archivo`, sample),
      mono: mono.length > 0 && document.fonts.check(`400 14px "IBM Plex Mono"`, sample),
      // both subset files of Archivo are in use on a Turkish page
      files: performance.getEntriesByType('resource').map((r) => r.name).filter((n) => n.endsWith('.woff2')).length,
    };
  });
  expect(loaded.archivo).toBe(true);
  expect(loaded.mono).toBe(true);
  expect(loaded.files).toBeGreaterThanOrEqual(3);
  // no request to Google Fonts or any other third-party font CDN
  const external = await page.evaluate(() => performance.getEntriesByType('resource').map((r) => r.name).filter((n) => !n.startsWith(location.origin)));
  expect(external).toEqual([]);
});
