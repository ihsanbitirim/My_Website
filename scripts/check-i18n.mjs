#!/usr/bin/env node
/**
 * Translation QA — fails (exit 1) when:
 *  • a key/array item exists in one language but not in another
 *  • a value is empty (except allow-listed keys)
 *  • {placeholders} differ between languages
 *  • a string is identical in all languages (likely untranslated; brand names allow-listed)
 *  • a string contains function words or characters of another language
 * Checks: src/i18n/*.json, src/data/products.json, src/data/work.json, src/content/legal/<lang>/*.md
 *
 *   npm run check:i18n
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { foreignHits } from './lib/lang-markers.mjs';

const root = process.cwd();
const LANGS = ['de', 'en', 'tr'];
const REF = 'de';
const errors = [];
const warnings = [];

/** Values allowed to be identical in every language (brand names, product names, codes, numbers). */
const SAME_OK = new Set([
  'Apps', 'Beta', 'Live', 'Web', 'Android', 'iOS', 'App', 'FAQ', 'Status', 'Name', 'Website', 'Websites', 'Websites',
  'Spritie', 'Quittr', 'Vokabo', 'Tagwerk', 'Voltlog', 'Flow', '1', '2', '–', '1440 px', '{price}', 'Website Starter', 'Website Business',
  'Starter', 'Business', 'Custom', 'Pforzheim, Baden-Württemberg',
]);
const EMPTY_OK = new Set(['legal.bindingNote@de']);
/** Only placeholders, digits and punctuation → nothing to translate. */
const isTrivial = (v) => /^[\d\s.,:;\-–—+×/%€$()✓·]*$/.test(v.replace(/\{\w+\}/g, ''));

function flatten(obj, prefix = '', out = {}) {
  if (Array.isArray(obj)) {
    out[`${prefix}.length`] = obj.length;
    obj.forEach((v, i) => flatten(v, `${prefix}[${i}]`, out));
  } else if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) flatten(v, prefix ? `${prefix}.${k}` : k, out);
  } else out[prefix] = obj;
  return out;
}
const vars = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');

function compare(label, perLang) {
  const flat = Object.fromEntries(LANGS.map((l) => [l, flatten(perLang[l])]));
  const keys = new Set(LANGS.flatMap((l) => Object.keys(flat[l])));
  for (const key of keys) {
    for (const l of LANGS) {
      if (!(key in flat[l])) errors.push(`${label}: "${key}" missing in ${l.toUpperCase()}`);
    }
    if (key.endsWith('.length')) {
      const lens = LANGS.map((l) => flat[l][key]);
      if (new Set(lens).size > 1) errors.push(`${label}: array "${key.replace(/\.length$/, '')}" has different lengths (${lens.join('/')})`);
      continue;
    }
    const values = LANGS.map((l) => flat[l][key]);
    if (values.some((v) => typeof v !== 'string')) continue;
    LANGS.forEach((l, i) => {
      const v = values[i];
      if (!v.trim() && !EMPTY_OK.has(`${key}@${l}`)) errors.push(`${label}: "${key}" is empty in ${l.toUpperCase()}`);
      for (const p of foreignHits(v, l)) errors.push(`${label}: "${key}" (${l.toUpperCase()}) → ${p}: "${v.slice(0, 80)}"`);
    });
    const v0 = vars(values[0]);
    LANGS.forEach((_, i) => {
      if (vars(values[i]) !== v0) errors.push(`${label}: "${key}" placeholders differ: ${LANGS.map((x, j) => `${x}={${vars(values[j])}}`).join(' ')}`);
    });
    const clean = values.map((v) => v.replace(/­/g, ''));
    if (new Set(clean).size === 1 && clean[0] && !SAME_OK.has(clean[0]) && !isTrivial(clean[0])) {
      errors.push(`${label}: "${key}" identical in all languages — untranslated? "${clean[0].slice(0, 60)}"`);
    }
  }
}

// 1) UI dictionaries
const dicts = Object.fromEntries(LANGS.map((l) => [l, JSON.parse(readFileSync(join(root, 'src/i18n', `${l}.json`), 'utf8'))]));
compare('i18n', dicts);

// 2) Products
const products = JSON.parse(readFileSync(join(root, 'src/data/products.json'), 'utf8'));
for (const p of products) {
  if (!p.i18n) { errors.push(`products: "${p.id}" has no i18n`); continue; }
  compare(`products[${p.id}]`, Object.fromEntries(LANGS.map((l) => [l, p.i18n[l] ?? {}])));
}

// 3) Portfolio & case studies
const work = JSON.parse(readFileSync(join(root, 'src/data/work.json'), 'utf8'));
for (const item of [...work.portfolio, ...work.caseStudies]) {
  compare(`work[${item.id}]`, Object.fromEntries(LANGS.map((l) => [l, item.i18n[l] ?? {}])));
}

// 4) Legal markdown: same files and same number of sections per language
const legalFiles = Object.fromEntries(LANGS.map((l) => [l, readdirSync(join(root, 'src/content/legal', l)).sort()]));
for (const l of LANGS) {
  if (legalFiles[l].join() !== legalFiles[REF].join()) errors.push(`legal: ${l.toUpperCase()} has files [${legalFiles[l]}] vs ${REF.toUpperCase()} [${legalFiles[REF]}]`);
}
for (const f of legalFiles[REF]) {
  const counts = {};
  for (const l of LANGS) {
    let md;
    try { md = readFileSync(join(root, 'src/content/legal', l, f), 'utf8'); } catch { continue; }
    counts[l] = (md.match(/^## /gm) ?? []).length;
    const body = md.replace(/^---[\s\S]*?---/, '').replace(/\[[^\]]*\]/g, ' ');
    for (const para of body.split(/\n{2,}/)) {
      for (const p of foreignHits(para, l)) errors.push(`legal/${l}/${f} → ${p}: "${para.trim().slice(0, 70)}"`);
    }
  }
  if (new Set(Object.values(counts)).size > 1) errors.push(`legal/${f}: different number of sections ${JSON.stringify(counts)}`);
}

const total = Object.keys(flatten(dicts[REF])).length;
console.log(`Checked ${total} UI keys, ${products.length} products, ${work.portfolio.length + work.caseStudies.length} work items, ${legalFiles[REF].length} legal pages × ${LANGS.length} languages.`);
warnings.forEach((w) => console.warn(`  ⚠ ${w}`));
if (errors.length) {
  console.error(`\n✗ ${errors.length} translation problem(s):`);
  errors.forEach((e) => console.error(`  • ${e}`));
  process.exit(1);
}
console.log('✓ All translations complete and consistent.');
