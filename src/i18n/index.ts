/**
 * i18n core. UI strings live in ./de.json, ./en.json, ./tr.json (one file per language,
 * identical key structure). To add a language: add a JSON file here, register it in
 * `dictionaries` below and add the locale to `site.locales` in src/config/site.config.ts.
 */
import de from './de.json';
import en from './en.json';
import tr from './tr.json';
import { site, ownerName, type Locale, LOCALES, DEFAULT_LOCALE } from '../config/site.config';

export type Dict = typeof de;

const dictionaries: Record<Locale, Dict> = { de, en, tr };

export { LOCALES, DEFAULT_LOCALE };
export type { Locale };

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALES as string[]).includes(value);
}

export function localeInfo(lang: Locale) {
  const info = site.locales.find((l) => l.code === lang);
  if (!info) throw new Error(`Unknown locale "${lang}"`);
  return info;
}

/** Replace {placeholders}. `name` (site name) and `owner` are always available. */
export function interpolate(template: string, vars: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in vars ? String(vars[key]) : match,
  );
}

export function createI18n(lang: Locale) {
  const d = dictionaries[lang];
  if (!d) throw new Error(`No dictionary for locale "${lang}"`);
  const defaults = { name: site.name, owner: ownerName(lang) };
  const f = (template: string, vars: Record<string, string | number> = {}) =>
    interpolate(template, { ...defaults, ...vars });
  return { lang, d, f, info: localeInfo(lang) };
}

export type I18n = ReturnType<typeof createI18n>;

export function getDict(lang: Locale): Dict {
  return dictionaries[lang];
}
