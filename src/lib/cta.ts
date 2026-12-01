import type { Locale } from '../config/site.config';
import { getDict } from '../i18n';
import { sectionPath } from '../i18n/routes';
import type { Product, Category } from './products';
import { primaryLink } from './products';

/** Which request type the contact form should pre-select for a category. */
export const FORM_TYPE: Record<Category, 'app' | 'website' | 'automation' | 'other'> = {
  apps: 'app',
  web: 'website',
  automation: 'automation',
  ai: 'automation',
  training: 'other',
  digital: 'other',
};

export interface Cta {
  href: string;
  label: string;
  external: boolean;
}

function contactLink(lang: Locale, p: Product): string {
  return sectionPath(lang, 'contact', { type: FORM_TYPE[p.category], ref: p.id });
}

export function resolveCta(p: Product, lang: Locale): Cta {
  const d = getDict(lang).cta;
  const label = d[p.cta];
  const ext = (href: string | undefined): Cta =>
    href ? { href, label, external: href !== '#' && /^https?:/.test(href) } : { href: contactLink(lang, p), label, external: false };

  switch (p.cta) {
    case 'download':
    case 'beta':
      return ext(primaryLink(p));
    case 'open':
      return ext(p.links.web);
    case 'buy':
      return ext(p.links.shop);
    case 'notify':
    case 'quote':
    case 'book':
    case 'contact':
    default:
      return { href: contactLink(lang, p), label, external: false };
  }
}
