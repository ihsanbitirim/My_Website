/**
 * Background vector field ("iron filings").
 * Short line segments follow a mode per section — noise (hero) → radial (apps) →
 * grid (web) → flow (automation). The pointer acts like a magnet: nearby segments
 * align around it and grow darker. Cheap: one canvas, ~1.5k segments, batched paths.
 */
export type FieldMode = 'noise' | 'radial' | 'grid' | 'flow' | 'calm';

const HALF_PI = Math.PI / 2;

function lerpAngle(a: number, b: number, k: number): number {
  // segments are undirected → compare modulo π
  let d = b - a;
  d = (((d + HALF_PI) % Math.PI) + Math.PI) % Math.PI - HALF_PI;
  return a + d * k;
}

export function initField(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Only initialised when effects are on (see main.ts); the header toggle can stop it later.
  const reduce = false;
  const coarse = matchMedia('(pointer: coarse)').matches;
  const readInk = () => getComputedStyle(document.documentElement).getPropertyValue('--c-ink').trim() || '#121211';
  let ink = readInk();
  const fxOn = () => document.documentElement.dataset.effects !== 'off';

  let W = 0;
  let H = 0;
  let spacing = 28;
  let count = 0;
  let px = new Float32Array(0);
  let py = new Float32Array(0);
  let ang = new Float32Array(0);
  let heat = new Float32Array(0);

  let mode: FieldMode = 'noise';
  let preview: FieldMode | null = null;
  const pointer = { x: -1e4, y: -1e4, active: false };
  let scrollY = window.scrollY;
  let scrollVel = 0;
  let covered = false;
  /** Sections that have their own motion (e.g. the morph) freeze the drift: one mover per screen. */
  let still = false;
  let clock = 0;
  let lastNow = performance.now();
  let raf = 0;
  let running = false;
  let lastFrame = 0;
  const frameBudget = coarse ? 1000 / 30 : 0;

  function noise(x: number, y: number, t: number): number {
    return (
      Math.sin(x * 0.0042 + t * 0.00011 + Math.sin(y * 0.0031 - t * 0.00007) * 1.7) +
      Math.cos(y * 0.0047 - t * 0.00009 + Math.sin(x * 0.0027) * 1.3)
    );
  }

  function target(m: FieldMode, x: number, y: number, t: number): number {
    const sy = y + scrollY * 0.35;
    switch (m) {
      case 'radial':
        return Math.atan2(y - H * 0.5, x - W * 0.7);
      case 'grid': {
        const a = noise(x * 0.6, sy * 0.6, t * 0.5) * HALF_PI;
        return Math.round(a / HALF_PI) * HALF_PI;
      }
      case 'flow':
        return Math.sin(sy * 0.011 + t * 0.0005 + x * 0.0018) * 0.3;
      case 'calm':
        return noise(x, sy, t * 0.3) * 0.3;
      default:
        return noise(x, sy, t) * Math.PI * 0.75;
    }
  }

  function resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    spacing = W < 640 ? 34 : W < 1100 ? 30 : 28;
    const cols = Math.ceil(W / spacing) + 1;
    const rows = Math.ceil(H / spacing) + 1;
    count = cols * rows;
    px = new Float32Array(count);
    py = new Float32Array(count);
    ang = new Float32Array(count);
    heat = new Float32Array(count);
    const t = clock;
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const k = j * cols + i;
        px[k] = i * spacing + spacing * 0.5;
        py[k] = j * spacing + spacing * 0.5;
        ang[k] = target(mode, px[k], py[k], t);
      }
    }
    draw(performance.now(), true);
  }

  function draw(now: number, snap = false): void {
    const dt = Math.min(now - lastNow, 100);
    lastNow = now;
    if (!still) clock += dt;
    const t = clock;
    const m = preview ?? mode;
    const R = coarse || reduce ? 0 : 170;
    const R2 = R * R;
    const k1 = snap ? 1 : 0.075;
    scrollVel *= 0.9;
    const turb = Math.min(Math.abs(scrollVel) * 0.004, 0.6);

    ctx!.clearRect(0, 0, W, H);
    ctx!.lineCap = 'round';
    ctx!.lineWidth = 1;
    ctx!.strokeStyle = ink;
    ctx!.globalAlpha = 0.15;
    ctx!.beginPath();

    const hot: number[] = [];
    for (let k = 0; k < count; k++) {
      const x = px[k];
      const y = py[k];
      let a = target(m, x, y, t);
      if (turb > 0.01) a += Math.sin(x * 0.02 + y * 0.013 + t * 0.004) * turb;
      let h = 0;
      if (pointer.active && R2) {
        const dx = x - pointer.x;
        const dy = y - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < R2) {
          const f = 1 - Math.sqrt(d2) / R;
          h = f * f;
          a = lerpAngle(a, Math.atan2(dy, dx) + HALF_PI, Math.min(1, h * 1.4));
        }
      }
      ang[k] = lerpAngle(ang[k], a, k1);
      heat[k] += (h - heat[k]) * 0.14;
      if (heat[k] > 0.06) {
        hot.push(k);
        continue;
      }
      const len = 5;
      const c = Math.cos(ang[k]) * len;
      const s = Math.sin(ang[k]) * len;
      ctx!.moveTo(x - c, y - s);
      ctx!.lineTo(x + c, y + s);
    }
    ctx!.stroke();

    if (hot.length) {
      ctx!.strokeStyle = ink;
      ctx!.lineWidth = 1.5;
      const buckets: [number, number, number][] = [
        [0.06, 0.3, 0.3],
        [0.3, 0.6, 0.5],
        [0.6, 2, 0.75],
      ];
      for (const [lo, hi, alpha] of buckets) {
        ctx!.globalAlpha = alpha;
        ctx!.beginPath();
        for (const k of hot) {
          if (heat[k] < lo || heat[k] >= hi) continue;
          const len = 5 + heat[k] * 8;
          const c = Math.cos(ang[k]) * len;
          const s = Math.sin(ang[k]) * len;
          ctx!.moveTo(px[k] - c, py[k] - s);
          ctx!.lineTo(px[k] + c, py[k] + s);
        }
        ctx!.stroke();
      }
    }
    ctx!.globalAlpha = 1;
  }

  function loop(now: number): void {
    raf = requestAnimationFrame(loop);
    if (frameBudget && now - lastFrame < frameBudget) return;
    lastFrame = now;
    draw(now);
  }

  function start(): void {
    if (running || reduce || covered || document.hidden || !fxOn()) return;
    running = true;
    raf = requestAnimationFrame(loop);
  }
  function stop(): void {
    running = false;
    cancelAnimationFrame(raf);
  }

  function setMode(next: FieldMode): void {
    if (next === mode) return;
    mode = next;
    if (reduce) draw(performance.now(), true);
  }

  // ── wiring ──
  resize();
  canvas.classList.add('is-on');
  start();

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(resize, 120);
  });
  window.addEventListener(
    'scroll',
    () => {
      const y = window.scrollY;
      scrollVel += y - scrollY;
      scrollY = y;
      if (reduce) draw(performance.now(), true);
    },
    { passive: true },
  );
  if (!coarse && !reduce) {
    window.addEventListener(
      'pointermove',
      (e) => {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.active = true;
      },
      { passive: true },
    );
    document.documentElement.addEventListener('pointerleave', () => (pointer.active = false));
  }
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  window.addEventListener('effects:change', () => (fxOn() ? start() : stop()));
  window.addEventListener('theme:change', () => {
    ink = readInk();
    draw(performance.now());
  });

  // Section modes: whichever [data-field] section crosses the viewport centre wins.
  const sections = document.querySelectorAll<HTMLElement>('[data-field]');
  const covers = document.querySelectorAll<HTMLElement>('[data-field-cover]');
  const coverState = new Map<Element, boolean>();
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const el = e.target as HTMLElement;
        if (el.hasAttribute('data-field-cover')) {
          coverState.set(el, e.isIntersecting);
          covered = [...coverState.values()].some(Boolean);
          canvas.classList.toggle('is-on', !covered);
          if (covered) stop();
          else start();
        } else if (e.isIntersecting) {
          setMode((el.dataset.field as FieldMode) || 'noise');
          still = el.hasAttribute('data-field-still');
        }
      }
    },
    { rootMargin: '-50% 0px -50% 0px' },
  );
  sections.forEach((s) => io.observe(s));
  covers.forEach((c) => io.observe(c));

  // Hover previews (hero routes): show the order each category brings.
  document.querySelectorAll<HTMLElement>('[data-field-preview]').forEach((el) => {
    const on = () => (preview = (el.dataset.fieldPreview as FieldMode) ?? null);
    const off = () => (preview = null);
    el.addEventListener('pointerenter', on);
    el.addEventListener('pointerleave', off);
    el.addEventListener('focus', on);
    el.addEventListener('blur', off);
  });
  window.addEventListener('field:mode', (e) => setMode((e as CustomEvent<FieldMode>).detail));
}
