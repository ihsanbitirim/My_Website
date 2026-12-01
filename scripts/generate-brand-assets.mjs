#!/usr/bin/env node
/**
 * Generates favicon set, web manifest and Open Graph images (one per language)
 * from src/config/site.config.ts + the translation files. Re-run after changing
 * the site name or colours:
 *
 *   npm run assets
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import sharp from 'sharp';
import { chromium } from 'playwright';

const root = process.cwd();
const { site, LOCALES } = await import(resolve(root, 'src/config/site.config.ts'));
const pub = join(root, 'public');
mkdirSync(join(pub, 'og'), { recursive: true });
const C = site.theme.colors;

/* ── Favicons ─────────────────────────────────────────────────────────── */
const mark = (size, pad = 0, radius = 6) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-pad} ${-pad} ${32 + pad * 2} ${32 + pad * 2}" width="${size}" height="${size}">
  <rect x="${-pad}" y="${-pad}" width="${32 + pad * 2}" height="${32 + pad * 2}" rx="${radius}" fill="${C.ink}"/>
  <rect x="4.5" y="4.5" width="23" height="23" fill="none" stroke="${C.paper}" stroke-width="1.6"/>
  <path d="M7.5 18 9.6 12.6l2.2 8.2 2.2-10.4 2.2 8.8 1.6-1.6h6.7" fill="none" stroke="${C.signal}" stroke-width="2.4" stroke-linejoin="bevel" stroke-linecap="square"/>
</svg>`;
writeFileSync(join(pub, 'favicon.svg'), mark(32));
const png = (svg, size) => sharp(Buffer.from(svg)).resize(size, size).png().toBuffer();
const p32 = await png(mark(32), 32);
const p16 = await png(mark(32), 16);
writeFileSync(join(pub, 'apple-touch-icon.png'), await png(mark(180, 3, 0), 180));
writeFileSync(join(pub, 'icon-192.png'), await png(mark(192, 0, 6), 192));
writeFileSync(join(pub, 'icon-512.png'), await png(mark(512, 0, 6), 512));
writeFileSync(join(pub, 'icon-maskable-512.png'), await png(mark(512, 7, 0), 512));

// favicon.ico with embedded PNGs (16 + 32)
function ico(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  const entries = [];
  let offset = 6 + images.length * 16;
  for (const { size, data } of images) {
    const e = Buffer.alloc(16);
    e.writeUInt8(size === 256 ? 0 : size, 0);
    e.writeUInt8(size === 256 ? 0 : size, 1);
    e.writeUInt8(0, 2);
    e.writeUInt8(0, 3);
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(data.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += data.length;
    entries.push(e);
  }
  return Buffer.concat([header, ...entries, ...images.map((i) => i.data)]);
}
writeFileSync(join(pub, 'favicon.ico'), ico([{ size: 16, data: p16 }, { size: 32, data: p32 }]));

writeFileSync(
  join(pub, 'site.webmanifest'),
  JSON.stringify(
    {
      name: `${site.name} — ${site.owner.name}`,
      short_name: site.name,
      start_url: '/',
      display: 'browser',
      background_color: C.paper,
      theme_color: C.paper,
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    null,
    2,
  ) + '\n',
);

/* ── Open Graph images (1200×630) ─────────────────────────────────────── */
const font = (f) => `data:font/woff2;base64,${readFileSync(join(root, 'src/assets/fonts', f)).toString('base64')}`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });

for (const lang of LOCALES) {
  const d = JSON.parse(readFileSync(join(root, 'src/i18n', `${lang}.json`), 'utf8'));
  const title = d.hero.title.join(' ').replace(/­/g, '');
  const ticks = Array.from({ length: 54 }, (_, i) => `<span style="left:${i * 20}px;height:${i % 5 ? 6 : 12}px"></span>`).join('');
  let lines = '';
  for (let y = 20; y < 630; y += 30) {
    for (let x = 700; x < 1200; x += 30) {
      const a = Math.sin(x * 0.012 + y * 0.008) * 1.4 + Math.cos(y * 0.015) * 0.8;
      const hot = Math.hypot(x - 1010, y - 300) < 120;
      const len = hot ? 11 : 6;
      lines += `<line x1="${x - Math.cos(a) * len}" y1="${y - Math.sin(a) * len}" x2="${x + Math.cos(a) * len}" y2="${y + Math.sin(a) * len}" stroke="${hot ? C.signal : C.ink}" stroke-opacity="${hot ? 0.9 : 0.22}" stroke-width="${hot ? 2 : 1.2}" stroke-linecap="round"/>`;
    }
  }
  await page.setContent(`<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><style>
    @font-face{font-family:A;src:url(${font('archivo-latin.woff2')}) format('woff2');font-weight:300 800;font-stretch:62% 125%}
    @font-face{font-family:A;src:url(${font('archivo-latin-ext.woff2')}) format('woff2');font-weight:300 800;font-stretch:62% 125%;unicode-range:U+0100-017F}
    @font-face{font-family:M;src:url(${font('plexmono-latin-400.woff2')}) format('woff2')}
    @font-face{font-family:M;src:url(${font('plexmono-latin-ext-400.woff2')}) format('woff2');unicode-range:U+0100-017F}
    *{margin:0;box-sizing:border-box}
    body{width:1200px;height:630px;background:${C.paper};color:${C.ink};font-family:A;position:relative;overflow:hidden}
    svg.f{position:absolute;inset:0}
    .ruler{position:absolute;left:64px;right:64px;top:64px;border-top:1.5px solid ${C.ink}}
    .ruler span{position:absolute;top:0;width:1.5px;background:${C.ink}}
    .meta{position:absolute;left:64px;top:84px;font-family:M;font-size:18px;letter-spacing:.06em;text-transform:uppercase;color:${C.graphite}}
    .meta b{color:${C.signalInk};font-weight:400;margin-right:18px}
    h1{position:absolute;left:64px;top:150px;width:780px;font-size:66px;line-height:.98;font-weight:660;font-stretch:108%;letter-spacing:-.035em}
    .brand{position:absolute;left:64px;bottom:56px;display:flex;align-items:center;gap:16px;font-weight:740;font-stretch:120%;font-size:40px;letter-spacing:-.02em}
    .brand i{display:block;width:44px;height:44px}
    .tb{position:absolute;right:64px;bottom:56px;display:grid;grid-template-columns:auto auto;border:1.5px solid ${C.ink};font-family:M;font-size:15px;text-transform:uppercase;letter-spacing:.05em;background:${C.paper}}
    .tb div{padding:10px 16px;border-right:1.5px solid ${C.ink}}.tb div:last-child{border-right:0}
    .tb small{display:block;color:${C.mute};font-size:11px;margin-bottom:3px}
  </style></head><body>
    <svg class="f" viewBox="0 0 1200 630">${lines}</svg>
    <div class="ruler">${ticks}</div>
    <p class="meta"><b>§00</b>${site.owner.name} — ${d.hero.eyebrow}</p>
    <h1>${title}</h1>
    <div class="brand"><i>${mark(44)}</i>${site.name}</div>
    <div class="tb"><div><small>${d.footer.location}</small>${site.owner.city}, ${site.owner.country}</div><div><small>${d.footer.scale}</small>1:1</div></div>
  </body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(pub, 'og', `og-${lang}.png`) });
}
await browser.close();
console.log('✓ favicons, manifest and OG images written to public/');
