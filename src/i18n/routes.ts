/**
 * Localised URL slugs. Every page key maps to one slug per language, so the language
 * switcher, hreflang tags and the sitemap can always find the equivalent page.
 */
import type { Locale } from '../config/site.config';
import { LOCALES } from '../config/site.config';

export const ROUTES = {
  home: { de: '', en: '', tr: '' },
  catalog: { de: 'katalog', en: 'catalogue', tr: 'katalog' },
  imprint: { de: 'impressum', en: 'legal-notice', tr: 'kunye' },
  privacy: { de: 'datenschutz', en: 'privacy', tr: 'gizlilik' },
  thanks: { de: 'danke', en: 'thank-you', tr: 'tesekkurler' },
  /** Collection prefixes: /de/apps/spritie/, /de/leistungen/website-starter/ … */
  app: { de: 'apps', en: 'apps', tr: 'uygulamalar' },
  service: { de: 'leistungen', en: 'services', tr: 'hizmetler' },
} as const satisfies Record<string, Record<Locale, string>>;

export type PageKey = keyof typeof ROUTES;

/** Section anchors on the home page (language-neutral ids). */
export const SECTIONS = {
  apps: 'apps',
  web: 'websites',
  automation: 'automation',
  more: 'more',
  calculator: 'calculator',
  work: 'work',
  faq: 'faq',
  contact: 'contact',
} as const;

export function pagePath(lang: Locale, key: PageKey, id?: string): string {
  const slug = ROUTES[key][lang];
  const parts = [lang, slug, id].filter(Boolean);
  return `/${parts.join('/')}/`;
}

export function sectionPath(lang: Locale, section: keyof typeof SECTIONS, params?: Record<string, string>): string {
  const query = params ? `?${new URLSearchParams(params).toString()}` : '';
  return `/${lang}/${query}#${SECTIONS[section]}`;
}

export function alternates(key: PageKey, id?: string): Record<Locale, string> {
  return Object.fromEntries(LOCALES.map((l) => [l, pagePath(l, key, id)])) as Record<Locale, string>;
}
