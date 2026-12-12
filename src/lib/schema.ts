/** schema.org structured data builders (JSON-LD). */
import { site, ownerName, type Locale } from '../config/site.config';
import { getDict, interpolate } from '../i18n';
import { pagePath } from '../i18n/routes';
import { products, productPath, type Product } from './products';

const abs = (p: string) => new URL(p, site.url + '/').toString();
export const ORG_ID = `${site.url}/#business`;

export function businessLd(lang: Locale) {
  const d = getDict(lang);
  const vars = { name: site.name, owner: ownerName(lang) };
  return {
    '@type': 'ProfessionalService',
    '@id': ORG_ID,
    name: site.name,
    url: abs(`/${lang}/`),
    description: interpolate(d.meta.home.description, vars),
    email: site.contact.email,
    image: abs(`/og/og-${lang}.png`),
    logo: abs('/icon-512.png'),
    areaServed: [{ '@type': 'Country', name: 'Germany' }, { '@type': 'Country', name: 'Austria' }, { '@type': 'Country', name: 'Switzerland' }],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: d.catalog.title,
      itemListElement: products
        .filter((p) => p.category !== 'apps')
        .map((p) => ({
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name: p.i18n[lang].name, url: abs(productPath(lang, p)) },
        })),
    },
  };
}

export function websiteLd(lang: Locale) {
  return {
    '@type': 'WebSite',
    '@id': `${site.url}/#website`,
    name: site.name,
    url: abs('/'),
    inLanguage: lang,
    publisher: { '@id': ORG_ID },
  };
}

export function faqLd(lang: Locale) {
  return {
    '@type': 'FAQPage',
    mainEntity: getDict(lang).faq.items.map((it) => ({
      '@type': 'Question',
      name: it.q,
      acceptedAnswer: { '@type': 'Answer', text: it.a },
    })),
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.path) })),
  };
}

const APP_CATEGORY: Record<string, string> = {
  spritie: 'TravelApplication',
  quittr: 'FinanceApplication',
  vokabo: 'EducationalApplication',
  tagwerk: 'ProductivityApplication',
  voltlog: 'UtilitiesApplication',
};

function offerFor(p: Product) {
  const amount = p.price.type === 'free' || p.price.type === 'freemium' ? 0 : p.price.amount;
  if (amount === undefined) return undefined;
  if (p.price.type === 'from') {
    return {
      '@type': 'Offer',
      priceCurrency: 'EUR',
      price: amount,
      priceSpecification: { '@type': 'PriceSpecification', minPrice: amount, priceCurrency: 'EUR' },
    };
  }
  return { '@type': 'Offer', price: amount, priceCurrency: 'EUR' };
}

export function productLd(p: Product, lang: Locale) {
  const t = p.i18n[lang];
  const url = abs(productPath(lang, p));
  if (p.category === 'apps') {
    const os = p.platforms.map((pl) => ({ android: 'Android', ios: 'iOS', web: 'Web browser' })[pl]).join(', ');
    return {
      '@type': p.platforms.length === 1 && p.platforms[0] === 'web' ? 'WebApplication' : 'MobileApplication',
      name: t.name,
      description: t.description,
      url,
      inLanguage: lang,
      applicationCategory: APP_CATEGORY[p.id] ?? 'UtilitiesApplication',
      operatingSystem: os,
      image: p.media ? abs(p.media.icon) : undefined,
      publisher: { '@id': ORG_ID },
      offers: offerFor(p),
    };
  }
  return {
    '@type': 'Service',
    name: t.name,
    description: t.description,
    url,
    serviceType: getDict(lang).category[p.category],
    provider: { '@id': ORG_ID },
    areaServed: { '@type': 'Country', name: 'Germany' },
    audience: { '@type': 'Audience', audienceType: t.audience },
    offers: offerFor(p),
  };
}

export { pagePath };
