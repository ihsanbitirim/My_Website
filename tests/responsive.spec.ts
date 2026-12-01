import { test, expect } from '@playwright/test';
import { PAGES, LANGS, rememberLang } from './helpers';

const WIDTHS = [375, 768, 1280, 1920];

for (const w of WIDTHS) {
  for (const lang of LANGS) {
    test(`no horizontal overflow at ${w}px (${lang})`, async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' });
      const page = await ctx.newPage();
      await rememberLang(page, lang);
      const problems: string[] = [];
      for (const [key, paths] of Object.entries(PAGES)) {
        await page.goto(paths[lang]);
        await page.evaluate(() => document.fonts.ready);
        const res = await page.evaluate(() => {
          const vw = document.documentElement.clientWidth;
          const out: string[] = [];
          if (document.documentElement.scrollWidth > vw) out.push(`scrollWidth ${document.documentElement.scrollWidth}`);
          document.querySelectorAll('h1, h2, h3, h4, p, a, button, label, td, th, dd, li').forEach((el) => {
            if (el.closest('.spec-scroll, [aria-hidden="true"], .sr-only, .hp, .skip-link, .wordmark')) return;
            const r = el.getBoundingClientRect();
            if (r.width && (r.right > vw + 1 || r.left < -1)) out.push(`${el.tagName} "${el.textContent?.trim().slice(0, 30)}" ${Math.round(r.left)}–${Math.round(r.right)}`);
            if ((el as HTMLElement).scrollWidth > (el as HTMLElement).clientWidth + 2 && getComputedStyle(el).overflowX !== 'visible')
              out.push(`clipped ${el.tagName} "${el.textContent?.trim().slice(0, 30)}"`);
          });
          return out;
        });
        problems.push(...res.map((r) => `${key}: ${r}`));
      }
      expect(problems).toEqual([]);
      await ctx.close();
    });
  }
}
