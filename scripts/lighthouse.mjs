#!/usr/bin/env node
/**
 * Lighthouse QA for key pages in all languages, mobile + desktop.
 * Fails (exit 1) if any category scores below 90. Needs a running server
 * (`npm run preview`). Uses Playwright's Chromium unless CHROME_PATH is set.
 *
 *   npm run qa:lighthouse            # all pages, both form factors
 *   node scripts/lighthouse.mjs --only=/de/ --form=mobile
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
import { chromium } from 'playwright';

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')));
const base = args.base ?? 'http://127.0.0.1:4321';
const MIN = Number(args.min ?? 90);
const pages = args.only
  ? args.only.split(',')
  : ['/de/', '/en/', '/tr/', '/de/katalog/', '/en/apps/spritie/', '/tr/hizmetler/website-business/', '/de/impressum/'];
const forms = (args.form ?? 'mobile,desktop').split(',');
const out = join(process.cwd(), 'qa', 'artifacts', 'lighthouse');
mkdirSync(out, { recursive: true });

const chrome = await chromeLauncher.launch({
  chromePath: process.env.CHROME_PATH ?? chromium.executablePath(),
  chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu'],
});

const cats = ['performance', 'accessibility', 'best-practices', 'seo'];
const rows = [];
let failed = false;
for (const form of forms) {
  for (const path of pages) {
    const config = form === 'desktop' ? (await import('lighthouse/core/config/desktop-config.js')).default : undefined;
    const runner = await lighthouse(base + path, { port: chrome.port, output: 'html', logLevel: 'error', onlyCategories: cats }, config);
    const lhr = runner.lhr;
    const scores = Object.fromEntries(cats.map((c) => [c, Math.round((lhr.categories[c]?.score ?? 0) * 100)]));
    const metrics = {
      LCP: lhr.audits['largest-contentful-paint']?.displayValue,
      TBT: lhr.audits['total-blocking-time']?.displayValue,
      CLS: lhr.audits['cumulative-layout-shift']?.displayValue,
    };
    const bad = cats.filter((c) => scores[c] < MIN);
    if (bad.length) {
      failed = true;
      for (const c of bad) {
        const auditRefs = lhr.categories[c].auditRefs.filter((r) => r.weight > 0);
        const failing = auditRefs
          .map((r) => lhr.audits[r.id])
          .filter((a) => a.score !== null && a.score < 0.9)
          .map((a) => `      - ${a.id}: ${a.title} ${a.displayValue ?? ''}`);
        console.log(`    ${c} < ${MIN}:\n${failing.join('\n')}`);
      }
    }
    const file = `${form}-${path.replace(/\//g, '_').replace(/^_|_$/g, '') || 'root'}.html`;
    writeFileSync(join(out, file), runner.report);
    rows.push({ form, path, ...scores, ...metrics });
    console.log(`${bad.length ? '✗' : '✓'} ${form.padEnd(7)} ${path.padEnd(34)} P ${scores.performance}  A ${scores.accessibility}  BP ${scores['best-practices']}  SEO ${scores.seo}   LCP ${metrics.LCP}  TBT ${metrics.TBT}  CLS ${metrics.CLS}`);
  }
}
chrome.kill();
writeFileSync(join(out, 'summary.json'), JSON.stringify(rows, null, 2));
process.exit(failed ? 1 : 0);
