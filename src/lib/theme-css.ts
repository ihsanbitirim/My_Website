/** CSS custom properties for the light and dark themes, generated from site.config.ts. */
import { site } from '../config/site.config';

const kebab = (s: string) => s.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
const vars = (obj: Record<string, string>, prefix: string) =>
  Object.entries(obj).map(([k, v]) => `--${prefix}-${kebab(k)}:${v}`).join(';');

export function themeCss(): string {
  const light = vars(site.theme.colors, 'c');
  const dark = vars(site.theme.dark, 'c');
  const fonts = vars(site.theme.fonts, 'font');
  return (
    `:root{${light};${fonts};color-scheme:light}` +
    `:root[data-theme="dark"]{${dark};color-scheme:dark}` +
    // without JavaScript (no data-theme attribute) follow the system setting
    `@media (prefers-color-scheme: dark){:root:not([data-theme]){${dark};color-scheme:dark}}`
  );
}

/** Inline <head> script: applies the saved/system theme and effects setting before first paint. */
export function headScript(): string {
  const cfg = JSON.stringify({ t: site.themeStorageKey, e: site.effectsStorageKey });
  return `(function(){var c=${cfg},d=document.documentElement,t,e;d.classList.replace('no-js','js');` +
    `try{t=localStorage.getItem(c.t);e=localStorage.getItem(c.e)}catch(x){}` +
    `if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';` +
    `if(e!=='on'&&e!=='off')e=matchMedia('(prefers-reduced-motion: reduce)').matches?'off':'on';` +
    `d.setAttribute('data-theme',t);d.setAttribute('data-effects',e)})();`;
}
