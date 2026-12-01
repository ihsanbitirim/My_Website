/**
 * Language memory + suggestion.
 * - Clicking any [data-lang-link] stores the choice (localStorage, no cookie).
 * - If nothing is stored yet and the browser prefers another supported language,
 *   a small bar offers the same page in that language (in that language).
 */
import { site, LOCALES } from '../config/site.config';

const KEY = site.langStorageKey;

function read(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}
function save(lang: string): void {
  try {
    localStorage.setItem(KEY, lang);
  } catch {
    /* storage blocked – the choice simply isn't remembered */
  }
}
export function browserLang(): string | null {
  const list = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const l of list) {
    const code = String(l || '').slice(0, 2).toLowerCase();
    if ((LOCALES as string[]).includes(code)) return code;
  }
  return null;
}

export function initLang(): void {
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('[data-lang-link]');
    const lang = a?.dataset.langLink;
    if (lang) save(lang);
  });

  const box = document.querySelector<HTMLElement>('[data-lang-suggest]');
  if (!box) return;
  const current = box.dataset.current!;
  if (read()) return;
  const pref = browserLang();
  if (!pref || pref === current) return;

  const all = JSON.parse(box.dataset.strings || '{}');
  const s = all[pref];
  if (!s) return;
  const text = box.querySelector<HTMLElement>('[data-ls-text]')!;
  const link = box.querySelector<HTMLAnchorElement>('[data-ls-switch]')!;
  const dismiss = box.querySelector<HTMLButtonElement>('[data-ls-dismiss]')!;
  const dismissLabel = box.querySelector<HTMLElement>('[data-ls-dismiss-label]')!;
  box.lang = s.hreflang;
  text.textContent = s.suggest;
  link.textContent = s.switch;
  link.href = s.href + location.search + location.hash;
  link.hreflang = s.hreflang;
  link.dataset.langLink = pref;
  dismissLabel.textContent = s.dismiss;
  box.hidden = false;
  dismiss.addEventListener('click', () => {
    save(current);
    box.hidden = true;
  });
}
