/** Multilingual sitemap with xhtml:link alternates for every page group. */
import type { APIRoute } from 'astro';
import { site, LOCALES } from '../config/site.config';
import { localeInfo } from '../i18n';
import { alternates, type PageKey } from '../i18n/routes';
import { products } from '../lib/products';

export const GET: APIRoute = () => {
  const groups: { key: PageKey; id?: string; priority: string }[] = [
    { key: 'home', priority: '1.0' },
    { key: 'catalog', priority: '0.8' },
    ...products.map((p) => ({ key: (p.category === 'apps' ? 'app' : 'service') as PageKey, id: p.id, priority: '0.7' })),
    { key: 'imprint', priority: '0.2' },
    { key: 'privacy', priority: '0.2' },
  ];
  const lastmod = new Date().toISOString().slice(0, 10);
  const abs = (p: string) => new URL(p, site.url + '/').toString();

  const urls = groups.flatMap(({ key, id, priority }) => {
    const alts = alternates(key, id);
    const links = [
      ...LOCALES.map((l) => `    <xhtml:link rel="alternate" hreflang="${localeInfo(l).hreflang}" href="${abs(alts[l])}"/>`),
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${abs(key === 'home' ? '/' : alts[LOCALES[0]])}"/>`,
    ].join('\n');
    return LOCALES.map(
      (l) => `  <url>\n    <loc>${abs(alts[l])}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <priority>${priority}</priority>\n${links}\n  </url>`,
    );
  });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
