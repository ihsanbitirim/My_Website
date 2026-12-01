import type { Locale } from '../config/site.config';
import { localeInfo, getDict, interpolate } from '../i18n';
import type { Product } from './products';

/** Currency format. Turkish uses "1.490 €" (amount first) so suffixes like "'dan" read naturally. */
export function formatMoney(amount: number, lang: Locale): string {
  const intl = localeInfo(lang).intl;
  const fractions = Number.isInteger(amount) ? 0 : 2;
  if (lang === 'tr') {
    const n = new Intl.NumberFormat(intl, { minimumFractionDigits: fractions, maximumFractionDigits: fractions }).format(amount);
    return `${n} €`;
  }
  return new Intl.NumberFormat(intl, {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: fractions,
    maximumFractionDigits: fractions,
  }).format(amount);
}

export function formatPrice(p: Product, lang: Locale): string {
  const d = getDict(lang).price;
  const price = p.price.amount !== undefined ? formatMoney(p.price.amount, lang) : '';
  return interpolate(d[p.price.type], { price });
}

export function formatNumber(value: number, lang: Locale, opts: Intl.NumberFormatOptions = {}): string {
  return new Intl.NumberFormat(localeInfo(lang).intl, opts).format(value);
}

export function formatHours(value: number, lang: Locale): string {
  return formatNumber(value, lang, { maximumFractionDigits: 2 });
}

export interface Metric {
  value: number;
  style: 'percent' | 'decimal' | 'unit' | 'multiplier';
  unit?: string;
  decimals?: number;
}

/** Intl options for a metric — shared by the server render and the count-up animation. */
export function metricOptions(m: Metric): Intl.NumberFormatOptions {
  const decimals = m.decimals ?? 0;
  const base = { minimumFractionDigits: decimals, maximumFractionDigits: decimals };
  if (m.style === 'percent') return { ...base, style: 'percent', signDisplay: 'auto' };
  if (m.style === 'unit') return { ...base, style: 'unit', unit: m.unit, unitDisplay: 'narrow' };
  return base;
}

export function formatMetric(m: Metric, lang: Locale): string {
  const s = formatNumber(m.value, lang, metricOptions(m)).replace('-', '−');
  return m.style === 'multiplier' ? `${s}×` : s;
}

export function formatDate(date: Date, lang: Locale): string {
  return new Intl.DateTimeFormat(localeInfo(lang).intl, { year: 'numeric', month: 'long', day: 'numeric' }).format(date);
}
