/**
 * Loads and validates src/data/products.json at build time.
 * If a field or a language is missing, the build fails with a readable message —
 * so a broken product can never reach production.
 */
import { z } from 'astro/zod';
import raw from '../data/products.json';
import { LOCALES, type Locale } from '../config/site.config';
import { pagePath } from '../i18n/routes';

export const CATEGORIES = ['apps', 'web', 'automation', 'ai', 'training', 'digital'] as const;
export const STATUSES = ['live', 'beta', 'soon'] as const;
export const PLATFORMS = ['android', 'ios', 'web'] as const;
export const CTAS = ['download', 'open', 'beta', 'notify', 'quote', 'book', 'buy', 'contact'] as const;

export type Category = (typeof CATEGORIES)[number];
export type Status = (typeof STATUSES)[number];
export type Platform = (typeof PLATFORMS)[number];

const specsSchema = z.object({
  idealFor: z.string(),
  pages: z.string(),
  languages: z.string(),
  cms: z.string(),
  seo: z.string(),
  extras: z.string(),
  delivery: z.string(),
});

const textSchema = z.object({
  name: z.string().min(1),
  tagline: z.string().min(1),
  description: z.string().min(1),
  features: z.array(z.string().min(1)).min(1),
  audience: z.string().min(1),
  specs: specsSchema.optional(),
  effect: z
    .object({ process: z.string(), before: z.string(), after: z.string() })
    .optional(),
});

const i18nShape = Object.fromEntries(LOCALES.map((l) => [l, textSchema])) as Record<
  Locale,
  typeof textSchema
>;

const productSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/, 'id must be lowercase-kebab-case (used in the URL)'),
    category: z.enum(CATEGORIES),
    status: z.enum(STATUSES),
    order: z.number().default(100),
    featured: z.boolean().default(false),
    cta: z.enum(CTAS),
    platforms: z.array(z.enum(PLATFORMS)).default([]),
    tier: z.enum(['starter', 'business', 'custom']).optional(),
    links: z
      .object({
        googlePlay: z.string().optional(),
        appStore: z.string().optional(),
        web: z.string().optional(),
        shop: z.string().optional(),
      })
      .default({}),
    media: z
      .object({
        icon: z.string(),
        screens: z.array(z.string()).default([]),
        /** Brand colour of the app — tints the stage behind its screenshots. */
        accent: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
      })
      .optional(),
    price: z.object({
      type: z.enum(['from', 'fixed', 'quote', 'free', 'freemium', 'perMonth']),
      amount: z.number().optional(),
    }),
    effect: z.object({ beforeHours: z.number(), afterHours: z.number() }).optional(),
    i18n: z.object(i18nShape),
  })
  .superRefine((p, ctx) => {
    if (p.category === 'apps' && !p.media) {
      ctx.addIssue({ code: 'custom', message: `App "${p.id}" needs media.icon` });
    }
    if (p.category === 'web' && p.tier) {
      for (const l of LOCALES) {
        if (!p.i18n[l].specs) ctx.addIssue({ code: 'custom', message: `Package "${p.id}" needs i18n.${l}.specs` });
      }
    }
    if (p.effect) {
      for (const l of LOCALES) {
        if (!p.i18n[l].effect) ctx.addIssue({ code: 'custom', message: `"${p.id}" has effect numbers but no i18n.${l}.effect texts` });
      }
    }
    if (['from', 'fixed', 'freemium', 'perMonth'].includes(p.price.type) && p.price.amount === undefined) {
      ctx.addIssue({ code: 'custom', message: `"${p.id}": price.type "${p.price.type}" needs price.amount` });
    }
    for (const l of LOCALES) {
      if (p.i18n[l].features.length !== p.i18n[LOCALES[0]].features.length) {
        ctx.addIssue({ code: 'custom', message: `"${p.id}": features count differs in "${l}"` });
      }
    }
  });

export type Product = z.infer<typeof productSchema>;

function load(): Product[] {
  const parsed = z.array(productSchema).safeParse(raw);
  if (!parsed.success) {
    const msg = parsed.error.issues
      .map((i) => `  • products.json → [${i.path.join('.')}] ${i.message}`)
      .join('\n');
    throw new Error(`\n\nInvalid src/data/products.json:\n${msg}\n`);
  }
  const ids = new Set<string>();
  for (const p of parsed.data) {
    if (ids.has(p.id)) throw new Error(`Duplicate product id "${p.id}" in products.json`);
    ids.add(p.id);
  }
  // Grouped by category (in CATEGORIES order), then by `order` within a category.
  return parsed.data.sort(
    (a, b) => CATEGORIES.indexOf(a.category) - CATEGORIES.indexOf(b.category) || a.order - b.order,
  );
}

export const products: Product[] = load();

export function byCategory(category: Category): Product[] {
  return products.filter((p) => p.category === category);
}

export function productPath(lang: Locale, p: Product): string {
  return pagePath(lang, p.category === 'apps' ? 'app' : 'service', p.id);
}

export function isApp(p: Product): boolean {
  return p.category === 'apps';
}

/** Primary external link for an app (first available store / web link). */
export function primaryLink(p: Product): string | undefined {
  return p.links.googlePlay ?? p.links.appStore ?? p.links.web ?? p.links.shop;
}

export function related(p: Product, max = 3): Product[] {
  const same = products.filter((x) => x.category === p.category && x.id !== p.id);
  const others = products.filter((x) => x.category !== p.category && x.featured);
  // Pad with one item per other category, so the row stays full when a category is small.
  const seen = new Set([...same, ...others].map((x) => x.category));
  const fill: Product[] = [];
  for (const x of products) {
    if (x.id === p.id || seen.has(x.category)) continue;
    seen.add(x.category);
    fill.push(x);
  }
  return [...same, ...others, ...fill].slice(0, max);
}

/** Screenshot paths for a language: "{lang}" in a path is replaced, so apps can ship localized screens. */
export function screensFor(p: Product, lang: Locale): string[] {
  return (p.media?.screens ?? []).map((s) => s.replaceAll('{lang}', lang));
}
