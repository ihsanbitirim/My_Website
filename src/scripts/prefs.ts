/**
 * Display preferences: light/dark theme and effects on/off.
 * The inline head script (src/lib/theme-css.ts) applies them before first paint;
 * this module wires the toggle buttons, remembers the choice and notifies other
 * modules via window events ('theme:change', 'effects:change').
 */
import { site } from '../config/site.config';

const root = document.documentElement;

function store(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage blocked — the choice simply isn't remembered */
  }
}
function stored(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export const isDark = () => root.dataset.theme === 'dark';
export const effectsOn = () => root.dataset.effects !== 'off';

export function setTheme(dark: boolean, persist = true): void {
  root.dataset.theme = dark ? 'dark' : 'light';
  if (persist) store(site.themeStorageKey, root.dataset.theme);
  sync();
  window.dispatchEvent(new CustomEvent('theme:change', { detail: root.dataset.theme }));
}

export function setEffects(on: boolean): void {
  root.dataset.effects = on ? 'on' : 'off';
  store(site.effectsStorageKey, root.dataset.effects);
  sync();
  window.dispatchEvent(new CustomEvent('effects:change', { detail: on }));
}

function sync(): void {
  document.querySelectorAll('[data-toggle-theme]').forEach((b) => b.setAttribute('aria-pressed', String(isDark())));
  document.querySelectorAll('[data-toggle-effects]').forEach((b) => b.setAttribute('aria-pressed', String(effectsOn())));
}

export function initPrefs(): void {
  sync();
  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    if (target.closest('[data-toggle-theme]')) setTheme(!isDark());
    else if (target.closest('[data-toggle-effects]')) setEffects(!effectsOn());
  });
  // Follow the system setting live until the visitor picks a theme explicitly.
  const mq = matchMedia('(prefers-color-scheme: dark)');
  mq.addEventListener('change', () => {
    if (!stored(site.themeStorageKey)) setTheme(mq.matches, false);
  });
}
