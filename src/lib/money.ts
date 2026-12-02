/** Locale-aware euro formatting without any dictionary import (safe for client bundles). */
export function formatEuro(amount: number, intl: string): string {
  const fractions = Number.isInteger(amount) ? 0 : 2;
  if (intl.startsWith('tr')) {
    // "1.490 €": amount first, so Turkish suffixes ("'dan") read naturally after "€" (avro).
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
