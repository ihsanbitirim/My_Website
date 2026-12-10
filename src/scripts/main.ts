/**
 * Client entry. Essentials (menu, language memory, filters, form) run immediately;
 * decorative layers (field, cursor, motion) are loaded when the browser is idle so
 * they never compete with the first paint.
 */
import { initHeader } from './header';
import { initLang } from './lang';
import { initFilters } from './filter';
import { initForm } from './form';
import { initCalc } from './calc';
import { initPrefs, effectsOn } from './prefs';

initHeader();
initLang();
initFilters();
initForm();
initCalc();
initPrefs();

const fine = matchMedia('(pointer: fine)').matches;
let loaded = false;
let motionLoaded = false;

const idle = (fn: () => void) =>
  'requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 1200 }) : setTimeout(fn, 250);

async function loadEffects(): Promise<void> {
  if (loaded) return;
  loaded = true;
  const canvas = document.querySelector<HTMLCanvasElement>('[data-field-canvas]');
  if (canvas) (await import('./field')).initField(canvas);
  if (fine) {
    (await import('./cursor')).initCursor();
    (await import('./magnetic')).initMagnetic();
  }
  const loadMotion = () => {
    if (motionLoaded || !effectsOn()) return;
    motionLoaded = true;
    import('./motion').then((m) => m.initMotion());
  };
  if (fine) {
    loadMotion(); // desktop: smooth scroll + scroll-scrubbed illustration
    return;
  }
  // Touch devices: no smooth scroll and no morph (static drawings), so the animation
  // library is only fetched when an animated part comes close to the viewport.
  const targets = document.querySelectorAll('[data-process], [data-proto]');
  if (!targets.length) return;
  const io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      loadMotion();
    },
    { rootMargin: '300px 0px' },
  );
  targets.forEach((t) => io.observe(t));
}

if (effectsOn()) idle(loadEffects);

// Header toggle: switching on loads the layers; switching off stops them. Scroll-driven
// motion cannot be unwound cleanly in place, so the page reloads (scroll position is kept).
window.addEventListener('effects:change', (e) => {
  const on = (e as CustomEvent<boolean>).detail;
  if (on) loadEffects();
  else if (motionLoaded) location.reload();
});
