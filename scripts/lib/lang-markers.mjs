/**
 * Heuristics to detect text that slipped into the wrong language.
 * Marker words are frequent function words that are unique to one of the three languages.
 */
export const MARKERS = {
  de: ['und', 'der', 'das', 'nicht', 'mit', 'für', 'ist', 'ich', 'wir', 'oder', 'auch', 'auf', 'eine', 'werden', 'ihre', 'ihren', 'zum', 'zur', 'bei', 'wenn', 'noch', 'schon', 'über', 'dass', 'sind', 'sie'],
  en: ['the', 'and', 'with', 'your', 'you', 'are', 'this', 'that', 'from', 'our', 'they', 'which', 'would', 'about', 'into', 'been', 'have', 'has', 'what', 'where'],
  tr: ['ve', 'bir', 'için', 'ile', 'bu', 'olarak', 'gibi', 'daha', 'çok', 'değil', 'olan', 'sonra', 'kadar', 'siz', 'sizin', 'bana', 'ben', 'şey', 'nasıl', 'neler'],
};

/** Characters that must not appear in a language (proper nouns are allow-listed). */
export const FOREIGN_CHARS = {
  de: /[ğışİŞĞ]/,
  en: /[äöüßÄÖÜğışİŞĞçÇ]/,
  tr: /[äßÄ]/,
};

/** Proper nouns / brand names that may contain "foreign" characters or be identical everywhere. */
export const ALLOWED_TOKENS = new Set(
  ['baden-württemberg', 'württemberg', 'türkçe', 'deutsch', 'english', 'i̇hsan', 'café', 'nordstadt', 'pforzheim', 'enztal', 'lexoffice', 'sevdesk', 'datev', 'n8n', 'chatgpt', 'claude', 'copilot', 'microsoft', 'google', 'spritie', 'quittr', 'vokabo', 'tagwerk', 'voltlog', 'kalibra', 'impressum', 'datenschutz', 'enz', 'tdddg', 'mstv', 'ddg', 'dsgvo', 'kvkk', 'ustg'].map((s) => s.toLowerCase()),
);

const WORD = /[\p{L}\p{N}][\p{L}\p{N}'’\-]*/gu;

export function tokens(text) {
  return (text.replace(/­/g, '').match(WORD) ?? []).map((t) => t.toLocaleLowerCase());
}

/** Returns a list of human-readable problems for `text` that should be in `lang`. */
export function foreignHits(text, lang) {
  const problems = [];
  const toks = tokens(text);
  for (const [other, words] of Object.entries(MARKERS)) {
    if (other === lang) continue;
    const own = new Set(MARKERS[lang]);
    const hits = toks.filter((t) => words.includes(t) && !own.has(t));
    if (hits.length) problems.push(`${other.toUpperCase()} words: ${[...new Set(hits)].join(', ')}`);
  }
  const charRe = FOREIGN_CHARS[lang];
  const badChars = toks.filter((t) => charRe.test(t) && !ALLOWED_TOKENS.has(t));
  if (badChars.length) problems.push(`foreign characters in: ${[...new Set(badChars)].join(', ')}`);
  return problems;
}
