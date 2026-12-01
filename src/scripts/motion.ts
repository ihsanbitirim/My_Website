/**
 * Scroll-driven motion (loaded lazily, never with prefers-reduced-motion).
 * Each section has its own entrance language — lines draw, numbers count, bars fill,
 * the drawing morphs — instead of one generic fade-in.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { SHAPES, SEGMENTS, type Segment } from '../lib/shapes';

gsap.registerPlugin(ScrollTrigger);

const EASE = 'expo.out';
const vh = () => window.innerHeight;
/** Elements already on screen at start-up are left alone (no flash of hidden content). */
const inView = (el: Element) => el.getBoundingClientRect().top < vh() * 0.92;

function reveal(targets: Element[] | NodeListOf<Element>, from: gsap.TweenVars, to: gsap.TweenVars = {}, trigger?: Element) {
  const list = [...targets].filter((el) => !inView(el));
  if (!list.length) return;
  gsap.fromTo(list, from, {
    ...to,
    scrollTrigger: { trigger: trigger ?? list[0], start: 'top 88%', once: true },
  });
}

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

function countUp(el: HTMLElement): void {
  const data = JSON.parse(el.dataset.metric || '{}') as { v: number; o: Intl.NumberFormatOptions; x: boolean; l: string };
  const fmt = new Intl.NumberFormat(data.l, data.o);
  const final = el.textContent;
  const state = { v: 0 };
  gsap.to(state, {
    v: data.v,
    duration: 1.6,
    ease: 'power3.out',
    onUpdate: () => {
      const s = fmt.format(state.v).replace('-', '−');
      el.textContent = data.x ? `${s}×` : s;
    },
    onComplete: () => {
      el.textContent = final;
    },
  });
}

export function initMotion(): void {
  const root = document.documentElement;
  setupLenis();
  root.classList.add('motion-ready');

  // Section rulers: drawn like a measuring tape.
  reveal(document.querySelectorAll('[data-rule]'), { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: EASE });

  // Apps: cards are "scanned" in from top to bottom.
  const appCards = document.querySelectorAll('.apps-grid [data-card]');
  reveal(appCards, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power3.inOut', stagger: 0.12 });

  // Catalog / related / automation service cards: quick staggered settle.
  document.querySelectorAll<HTMLElement>('.cat-grid, .auto-grid, .d-related-grid').forEach((grid) =>
    reveal(grid.querySelectorAll('[data-card]'), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: EASE, stagger: 0.06 }, grid),
  );

  // Web: the data sheet populates cell by cell.
  const spec = document.querySelector('[data-spec]');
  if (spec && !inView(spec)) {
    gsap.fromTo(
      spec.querySelectorAll('tbody td, tbody th, thead th'),
      { opacity: 0 },
      { opacity: 1, duration: 0.35, stagger: { each: 0.018 }, ease: 'none', scrollTrigger: { trigger: spec, start: 'top 80%', once: true } },
    );
  }

  // Portfolio: screenshots drift inside their browser frames.
  document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((img) => {
    gsap.fromTo(
      img,
      { yPercent: -6.5 },
      { yPercent: 0, ease: 'none', scrollTrigger: { trigger: img.closest('[data-parallax-frame]'), start: 'top bottom', end: 'bottom top', scrub: true } },
    );
  });

  // Automation: bars measure, then the saving counts down.
  document.querySelectorAll<HTMLElement>('[data-proto]').forEach((row) => {
    if (inView(row)) return;
    const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 85%', once: true } });
    tl.fromTo(row.querySelector('.bar--before'), { scaleX: 0 }, { scaleX: 1, duration: 1, ease: 'power2.out' })
      .fromTo(row.querySelector('.bar--after'), { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: 'power2.out' }, '-=0.3')
      .fromTo(row.querySelector('.proto-saving'), { opacity: 0, x: 12 }, { opacity: 1, x: 0, duration: 0.6, ease: EASE }, '-=0.2');
  });

  setupMorph();
  setupProcess();

  // More: index rows are revealed left-to-right like a plotter.
  document.querySelectorAll<HTMLElement>('.index').forEach((list) =>
    reveal(
      list.querySelectorAll('[data-row]'),
      { clipPath: 'inset(0% 100% 0% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'power3.inOut', stagger: 0.1 },
      list,
    ),
  );

  // Case studies: numbers are measured, not stated.
  document.querySelectorAll<HTMLElement>('[data-metric]').forEach((el) => {
    if (inView(el)) return;
    ScrollTrigger.create({ trigger: el, start: 'top 85%', once: true, onEnter: () => countUp(el) });
  });

  // About: the monogram is drawn with a pen.
  const mono = document.querySelector<SVGSVGElement>('[data-draw]');
  if (mono && !inView(mono)) {
    const shapes = [...mono.querySelectorAll<SVGGeometryElement>('rect, circle, path')];
    shapes.forEach((s) => {
      const len = s.getTotalLength();
      s.style.strokeDasharray = `${len}`;
      s.style.strokeDashoffset = `${len}`;
    });
    gsap.to(shapes, {
      strokeDashoffset: 0,
      duration: 1.6,
      ease: 'power2.inOut',
      stagger: 0.08,
      scrollTrigger: { trigger: mono, start: 'top 80%', once: true },
      onComplete: () => shapes.forEach((s) => (s.style.strokeDasharray = '')),
    });
  }

  // Recalculate after fonts settle (layout shifts change trigger positions).
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}
