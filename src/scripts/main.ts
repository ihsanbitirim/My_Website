/**
 * Client entry. Essentials (menu, language memory, filters, form) run immediately;
 * decorative layers (field, cursor, motion) are loaded when the browser is idle so
 * they never compete with the first paint.
 */
import { initHeader } from './header';
import { initLang } from './lang';
import { initClock } from './clock';
import { initFilters } from './filter';
import { initForm } from './form';

initHeader();
initLang();
initClock();
initFilters();
initForm();

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;

const idle = (fn: () => void) =>
  'requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 1200 }) : setTimeout(fn, 250);

idle(async () => {
  const canvas = document.querySelector<HTMLCanvasElement>('[data-field-canvas]');
  if (canvas) (await import('./field')).initField(canvas);
  if (fine && !reduce) {
    (await import('./cursor')).initCursor();
    (await import('./magnetic')).initMagnetic();
  }
  if (!reduce) (await import('./motion')).initMotion();
});
