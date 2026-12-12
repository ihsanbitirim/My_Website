import { readFileSync } from 'node:fs';
import type { Page } from '@playwright/test';

export const LANGS = ['de', 'en', 'tr'] as const;
export type Lang = (typeof LANGS)[number];

/** All indexable URLs (paths) from the built sitemap. */
export function sitemapPaths(): string[] {
  const xml = readFileSync('dist/sitemap.xml', 'utf8');
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
}

export const PAGES: Record<string, Record<Lang, string>> = {
  home: { de: '/de/', en: '/en/', tr: '/tr/' },
  catalog: { de: '/de/katalog/', en: '/en/catalogue/', tr: '/tr/katalog/' },
  app: { de: '/de/apps/spritie/', en: '/en/apps/spritie/', tr: '/tr/uygulamalar/spritie/' },
  service: { de: '/de/leistungen/workflow-automation/', en: '/en/services/workflow-automation/', tr: '/tr/hizmetler/workflow-automation/' },
  package: { de: '/de/leistungen/website-business/', en: '/en/services/website-business/', tr: '/tr/hizmetler/website-business/' },
  imprint: { de: '/de/impressum/', en: '/en/legal-notice/', tr: '/tr/kunye/' },
  privacy: { de: '/de/datenschutz/', en: '/en/privacy/', tr: '/tr/gizlilik/' },
  thanks: { de: '/de/danke/', en: '/en/thank-you/', tr: '/tr/tesekkurler/' },
};

export function dict(lang: Lang) {
  return JSON.parse(readFileSync(`src/i18n/${lang}.json`, 'utf8'));
}

/** Pretend the visitor already chose a language (suppresses the suggestion bar). */
export async function rememberLang(page: Page, lang: Lang) {
  await page.addInitScript((l) => {
    try {
      localStorage.setItem('site.lang', l);
    } catch {}
  }, lang);
}

/** Collect console errors, page errors and failed same-origin requests. */
export function watchErrors(page: Page) {
  const problems: string[] = [];
  page.on('console', (m) => m.type() === 'error' && problems.push(`console: ${m.text()}`));
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
  page.on('response', (r) => {
    const u = new URL(r.url());
    if (u.hostname === '127.0.0.1' && r.status() >= 400) problems.push(`HTTP ${r.status()} ${u.pathname}`);
  });
  return problems;
}
