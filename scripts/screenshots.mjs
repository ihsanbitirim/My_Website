#!/usr/bin/env node
/**
 * Visual QA: full-page screenshots for every language × width × key page, plus an
 * automatic overflow report (horizontal scroll, elements wider than the viewport,
 * text clipped inside its box). Needs a running server (npm run preview).
 *
 *   node scripts/screenshots.mjs [--base=http://127.0.0.1:4321] [--widths=375,768,1280,1920] [--langs=de,en,tr] [--pages=home,catalog]
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')));
const base = args.base ?? 'http://127.0.0.1:4321';
const widths = (args.widths ?? '375,768,1280,1920').split(',').map(Number);
const langs = (args.langs ?? 'de,en,tr').split(',');
const motion = args.motion === 'on' ? 'no-preference' : 'reduce';
const PAGES = {
  home: { de: '/de/', en: '/en/', tr: '/tr/' },
  catalog: { de: '/de/katalog/', en: '/en/catalogue/', tr: '/tr/katalog/' },
  app: { de: '/de/apps/spritie/', en: '/en/apps/spritie/', tr: '/tr/uygulamalar/spritie/' },
  service: { de: '/de/leistungen/website-business/', en: '/en/services/website-business/', tr: '/tr/hizmetler/website-business/' },
  automation: { de: '/de/leistungen/document-processing/', en: '/en/services/document-processing/', tr: '/tr/hizmetler/document-processing/' },
  imprint: { de: '/de/impressum/', en: '/en/legal-notice/', tr: '/tr/kunye/' },
  privacy: { de: '/de/datenschutz/', en: '/en/privacy/', tr: '/tr/gizlilik/' },
};
const pages = (args.pages ?? Object.keys(PAGES).join(',')).split(',');
const out = join(process.cwd(), 'qa', 'artifacts', 'screens');
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const report = [];
for (const lang of langs) {
  for (const w of widths) {
    const ctx = await browser.newContext({
      viewport: { width: w, height: w < 600 ? 812 : w < 1000 ? 1024 : 900 },
      deviceScaleFactor: 1,
      reducedMotion: motion,
      locale: lang,
    });
    // Language already chosen → no suggestion bar in the screenshots.
    await ctx.addInitScript((l) => localStorage.setItem('site.lang', l), lang);
    const page = await ctx.newPage();
    for (const key of pages) {
      const url = base + PAGES[key][lang];
      await page.goto(url, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      // Scroll through once so lazy images load, then back to the top.
      await page.evaluate(async () => {
        for (let y = 0; y < document.documentElement.scrollHeight; y += 500) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 30));
        }
        window.scrollTo(0, 0);
      });
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(150);
      const issues = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const found = [];
        if (document.documentElement.scrollWidth > vw + 1) found.push(`page scrollWidth ${document.documentElement.scrollWidth} > ${vw}`);
        for (const el of document.querySelectorAll('body *')) {
          const cs = getComputedStyle(el);
          if (cs.position === 'fixed' || cs.display === 'none' || cs.visibility === 'hidden') continue;
          if (el.closest('.spec-scroll, .hero-guides, [aria-hidden="true"], .sr-only, .pref-label, .hp, .skip-link')) continue;
          const r = el.getBoundingClientRect();
          if (r.width && r.right > vw + 1) found.push(`overflow-right ${Math.round(r.right - vw)}px: <${el.tagName.toLowerCase()} class="${el.className}">${(el.textContent || '').trim().slice(0, 40)}`);
          if (/^(H1|H2|H3|H4|P|A|SPAN|LABEL|DD|DT|LI|BUTTON|TD|TH)$/.test(el.tagName) && cs.overflow !== 'visible' && el.scrollWidth > el.clientWidth + 1)
            found.push(`clipped text: <${el.tagName.toLowerCase()} class="${el.className}">${(el.textContent || '').trim().slice(0, 40)}`);
        }
        return [...new Set(found)].slice(0, 25);
      });
      const file = join(out, `${lang}-${key}-${w}.png`);
      await page.screenshot({ path: file, fullPage: true });
      report.push({ lang, width: w, page: key, issues });
      console.log(`${issues.length ? '✗' : '✓'} ${lang} ${key} ${w}px${issues.length ? '\n    ' + issues.join('\n    ') : ''}`);
    }
    await ctx.close();
  }
}
await browser.close();
writeFileSync(join(out, 'report.json'), JSON.stringify(report, null, 2));
const bad = report.filter((r) => r.issues.length);
console.log(`\n${report.length - bad.length}/${report.length} screenshots without layout issues`);
process.exit(bad.length ? 1 : 0);
