/**
 * Scroll-driven motion (loaded lazily, never with prefers-reduced-motion).
 * Rules: motion must have a job (explain, show progress, give feedback), only one
 * thing moves per screen, and copy/actions are visible the moment they arrive.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { SHAPES, SEGMENTS, type Segment } from '../lib/shapes';

gsap.registerPlugin(ScrollTrigger);

const vh = () => window.innerHeight;
/** Elements already on screen at start-up are left alone (no flash of hidden content). */
const inView = (el: Element) => el.getBoundingClientRect().top < vh() * 0.92;

function setupLenis(): Lenis | null {
  if (!matchMedia('(pointer: fine)').matches) return null;
  const lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  // Same-page anchor links → smooth scroll + move focus for keyboard/screen-reader users.
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href*="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const url = new URL(a.href, location.href);
    if (url.pathname !== location.pathname || url.search !== location.search || !url.hash) return;
    const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!target) return;
    e.preventDefault();
    const offset = -(document.querySelector('[data-header]')?.getBoundingClientRect().height ?? 64) - 12;
    lenis.scrollTo(target, { offset, duration: 1.1 });
    history.pushState(null, '', url.hash);
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });
  return lenis;
}

function setupMorph(): void {
  const svg = document.querySelector<SVGSVGElement>('[data-morph-svg]');
  const section = document.querySelector<HTMLElement>('[data-morph-section]');
  if (!svg || !section || matchMedia('(max-width: 899px)').matches) return;
  const lines = [...svg.querySelectorAll<SVGLineElement>('[data-morph-lines] line')];
  const dims = [...svg.querySelectorAll<SVGGElement>('[data-dim]')];
  const steps = [...section.querySelectorAll<HTMLElement>('.mstep')];
  const index = section.querySelector<HTMLElement>('[data-morph-index]');
  const label = section.querySelector<HTMLElement>('[data-morph-label]');
  const bar = section.querySelector<HTMLElement>('[data-morph-progress]');
  const labels = steps.map((s) => s.querySelector('.mstep-idx')?.textContent?.split('/')[1]?.trim() ?? '');
  const modes = ['radial', 'grid', 'flow'];
  const n = SHAPES.length;
  let active = -1;

  const smooth = (x: number) => x * x * (3 - 2 * x);
  const clamp = (x: number) => Math.min(1, Math.max(0, x));

  const render = (p: number) => {
    const pos = p * (n - 1); // 0 … 2
    const from = Math.min(Math.floor(pos), n - 2);
    const local = pos - from;
    const e = clamp((local - 0.22) / 0.56); // hold at both ends
    const a = SHAPES[from];
    const b = SHAPES[from + 1];
    for (let k = 0; k < SEGMENTS; k++) {
      // cascade: segments re-assemble one after another
      const ek = smooth(clamp(e * 1.5 - (k / SEGMENTS) * 0.5));
      const s: Segment = [0, 0, 0, 0];
      for (let c = 0; c < 4; c++) s[c] = a[k][c] + (b[k][c] - a[k][c]) * ek;
      const l = lines[k];
      l.setAttribute('x1', s[0].toFixed(2));
      l.setAttribute('y1', s[1].toFixed(2));
      l.setAttribute('x2', s[2].toFixed(2));
      l.setAttribute('y2', s[3].toFixed(2));
    }
    const shown = from + e;
    dims.forEach((g, i) => (g.style.opacity = String(clamp(1 - Math.abs(shown - i) * 3))));
    const idx = Math.round(shown);
    if (idx !== active) {
      active = idx;
      steps.forEach((s, i) => s.classList.toggle('is-active', i === idx));
      if (index) index.textContent = `0${idx + 1} / 0${n}`;
      if (label) label.textContent = labels[idx];
      window.dispatchEvent(new CustomEvent('field:mode', { detail: modes[idx] }));
    }
    if (bar) bar.style.transform = `scaleX(${Math.max(0.04, p)})`;
  };

  render(0);
  ScrollTrigger.create({
    trigger: section.querySelector('.morph-steps'),
    start: 'top center',
    end: 'bottom center',
    scrub: 0.6,
    onUpdate: (self) => render(self.progress),
    onLeaveBack: () => window.dispatchEvent(new CustomEvent('field:mode', { detail: 'noise' })),
  });
}

function setupProcess(): void {
  const wrap = document.querySelector<HTMLElement>('[data-process]');
  if (!wrap) return;
  const body = wrap.querySelector<HTMLElement>('.process-body')!;
  const fill = wrap.querySelector<HTMLElement>('[data-process-fill]')!;
  const pulse = wrap.querySelector<HTMLElement>('[data-process-pulse]')!;
  const steps = [...wrap.querySelectorAll<HTMLElement>('[data-pstep]')];
  const vertical = () => matchMedia('(max-width: 1099px)').matches;
  ScrollTrigger.create({
    trigger: body,
    start: 'top 78%',
    end: 'bottom 55%',
    scrub: 0.4,
    onUpdate: ({ progress: p }) => {
      if (vertical()) {
        fill.style.transform = `scaleY(${p})`;
        pulse.style.top = `${p * 100}%`;
        pulse.style.left = '';
      } else {
        fill.style.transform = `scaleX(${p})`;
        pulse.style.left = `${p * 100}%`;
        pulse.style.top = '';
      }
      steps.forEach((s, i) => s.classList.toggle('is-done', p >= i / Math.max(1, steps.length - 1) - 0.02));
    },
  });
}

export function initMotion(): void {
  const root = document.documentElement;
  setupLenis();
  root.classList.add('motion-ready');

  // Motion budget: every animation has a job, and content is never hidden on arrival.
  // 1) Morph — explains the three disciplines as one method (scroll-scrubbed).
  setupMorph();
  // 2) Process track — shows where you are in a project as you read the steps.
  setupProcess();
  // 3) Before/after bars — make the measured reduction visible. Text and numbers
  //    are static; only the bars grow, once, when the row comes into view.
  document.querySelectorAll<HTMLElement>('[data-proto]').forEach((row) => {
    if (inView(row)) return;
    const bars = row.querySelectorAll('.bar');
    gsap.fromTo(bars, { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: 'power2.out', stagger: 0.25, scrollTrigger: { trigger: row, start: 'top 85%', once: true } });
  });

  // Recalculate after fonts settle (layout shifts change trigger positions).
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}
