/**
 * Flat, colourful illustrations for the signal-path section (400×400 viewBox).
 *
 * Every scene is built from the same named parts ("roles") — rounded rectangles that
 * can also be circles, pills or bars. Scrolling interpolates each part's position,
 * size, radius, rotation, colour and opacity, so the phone visibly re-arranges into a
 * website and then into an automation workflow. Pure string rendering: the same code
 * renders on the server (static SVG, no JS needed) and in the browser.
 */
import { site } from '../config/site.config';

const P = site.theme.illustration;
const ORANGE = site.theme.colors.signal;
const INK = site.theme.colors.ink;

export interface Part {
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
  c: string;
  o?: number; // opacity
  rot?: number; // degrees, around the centre
  s?: boolean; // casts a soft drop shadow
  f?: boolean; // floats gently (satellite elements)
}
type Scene = Partial<Record<Role, Part>>;

const ROLES = [
  'body', 'screen', 'line', 'bar', 'dot1', 'dot2', 'dot3',
  'A', 'A1', 'A2', 'cta',
  'B', 'B1', 'B2', 'B3',
  'C1', 'C2', 'C3', 'C1i', 'C2i', 'C3i', 'C1l', 'C2l', 'C3l',
  'chk1', 'chk2',
  'sat1', 'sat1i', 'sat1j', 'sat2', 'sat2i',
] as const;
type Role = (typeof ROLES)[number];

const p = (x: number, y: number, w: number, h: number, r: number, c: string, extra: Partial<Part> = {}): Part => ({ x, y, w, h, r, c, ...extra });
const dim = 'rgba(18,18,17,0.45)';

/* ── 1 · App: a phone with a dashboard, a list and one primary action ──────── */
const APP: Scene = {
  body: p(128, 22, 144, 356, 32, P.body, { s: true }),
  screen: p(137, 31, 126, 338, 24, P.surface),
  bar: p(180, 42, 40, 10, 5, P.body),
  A: p(149, 64, 102, 78, 16, P.steel),
  A1: p(161, 78, 46, 8, 4, P.surface, { o: 0.75 }),
  A2: p(161, 94, 74, 16, 8, P.surface),
  B: p(149, 152, 102, 54, 14, P.ochre),
  B1: p(161, 178, 12, 18, 3, P.body, { o: 0.75 }),
  B2: p(179, 168, 12, 28, 3, P.body, { o: 0.75 }),
  B3: p(197, 174, 12, 22, 3, P.body, { o: 0.75 }),
  C1: p(149, 216, 102, 28, 10, P.sand),
  C2: p(149, 250, 102, 28, 10, P.sand),
  C3: p(149, 284, 102, 28, 10, P.sand),
  C1i: p(156, 223, 14, 14, 7, P.sage),
  C2i: p(156, 257, 14, 14, 7, P.steel),
  C3i: p(156, 291, 14, 14, 7, P.ochre),
  C1l: p(177, 227, 56, 6, 3, dim),
  C2l: p(177, 261, 44, 6, 3, dim),
  C3l: p(177, 295, 50, 6, 3, dim),
  cta: p(162, 324, 76, 28, 14, ORANGE),
  sat1: p(290, 70, 58, 58, 17, P.ochre, { f: true, s: true }),
  sat1i: p(306, 86, 26, 26, 13, P.surface, { f: true }),
  sat2: p(44, 156, 74, 46, 15, P.sage, { f: true, s: true }),
  sat2i: p(56, 168, 42, 8, 4, P.surface, { f: true }),
  sat1j: p(56, 182, 28, 8, 4, P.surface, { f: true, o: 0.7 }),
};

/* ── 2 · Website: browser window with hero, image and three cards ─────────── */
const WEB: Scene = {
  body: p(30, 70, 340, 262, 22, P.body, { s: true }),
  screen: p(40, 100, 320, 222, 14, P.surface),
  bar: p(124, 81, 152, 10, 5, P.graphite),
  dot1: p(50, 81, 10, 10, 5, ORANGE),
  dot2: p(66, 81, 10, 10, 5, P.ochre),
  dot3: p(82, 81, 10, 10, 5, P.sage),
  A: p(54, 114, 176, 98, 16, P.steel),
  A1: p(70, 130, 110, 11, 5.5, P.surface),
  A2: p(70, 149, 82, 8, 4, P.surface, { o: 0.75 }),
  cta: p(70, 180, 66, 20, 10, ORANGE),
  B: p(240, 114, 106, 98, 16, P.ochre),
  B1: p(306, 128, 24, 24, 12, P.surface),
  B2: p(252, 176, 82, 24, 12, P.sage),
  C1: p(54, 224, 92, 84, 14, P.sand),
  C2: p(154, 224, 92, 84, 14, P.sage),
  C3: p(254, 224, 92, 84, 14, P.sand),
  C1i: p(66, 236, 20, 20, 10, P.sage),
  C2i: p(166, 236, 20, 20, 10, P.surface),
  C3i: p(266, 236, 20, 20, 10, P.steel),
  C1l: p(66, 272, 64, 7, 3.5, dim),
  C2l: p(166, 272, 64, 7, 3.5, P.surface),
  C3l: p(266, 272, 64, 7, 3.5, dim),
  sat1: p(300, 36, 74, 44, 15, P.sage, { f: true, s: true }),
  sat1i: p(312, 50, 26, 16, 8, P.surface, { f: true }),
  sat1j: p(344, 54, 18, 8, 4, P.surface, { f: true, o: 0.7 }),
  sat2: p(12, 250, 46, 46, 14, P.ochre, { f: true, s: true }),
  sat2i: p(25, 263, 20, 20, 10, P.surface, { f: true }),
};

/* ── 3 · Automation: workflow board — input → process → AI → result ───────── */
const FLOW: Scene = {
  body: p(22, 100, 356, 200, 26, P.body, { s: true }),
  line: p(70, 198, 260, 4, 2, '#6B6963'),
  bar: p(42, 118, 84, 12, 6, P.graphite),
  dot1: p(320, 120, 9, 9, 4.5, P.sage),
  dot2: p(334, 120, 9, 9, 4.5, P.ochre),
  dot3: p(348, 120, 9, 9, 4.5, P.surface, { o: 0.5 }),
  A: p(38, 166, 68, 68, 19, P.steel),
  A1: p(54, 187, 36, 26, 6, P.surface),
  A2: p(61, 193, 22, 5, 2.5, P.steel),
  B: p(124, 166, 68, 68, 19, P.ochre),
  B1: p(142, 184, 32, 32, 16, P.surface),
  B2: p(152, 194, 12, 12, 6, P.ochre),
  C1: p(210, 166, 68, 68, 19, P.sage),
  C1i: p(240, 182, 8, 36, 4, P.surface),
  C1l: p(226, 196, 36, 8, 4, P.surface),
  C2: p(107, 193, 14, 14, 4, P.sand),
  C3: p(193, 193, 14, 14, 4, P.sand),
  // captions under the four steps
  C2i: p(50, 250, 44, 7, 3.5, P.surface, { o: 0.45 }),
  C3i: p(136, 250, 44, 7, 3.5, P.surface, { o: 0.45 }),
  C2l: p(222, 250, 44, 7, 3.5, P.surface, { o: 0.45 }),
  C3l: p(308, 250, 44, 7, 3.5, P.surface, { o: 0.45 }),
  B3: p(193, 262, 14, 7, 3.5, P.surface, { o: 0 }),
  cta: p(296, 166, 68, 68, 19, ORANGE),
  chk1: p(311, 203, 20, 8, 4, P.surface, { rot: 45 }),
  chk2: p(320, 195, 34, 8, 4, P.surface, { rot: -48 }),
  sat1: p(272, 42, 104, 42, 15, P.sage, { f: true, s: true }),
  sat1i: p(286, 57, 12, 12, 6, P.surface, { f: true }),
  sat1j: p(306, 59, 54, 8, 4, P.surface, { f: true }),
  sat2: p(24, 316, 96, 42, 15, P.steel, { f: true, s: true }),
  sat2i: p(38, 333, 56, 8, 4, P.surface, { f: true }),
};

const RAW: Scene[] = [APP, WEB, FLOW];

/** Fill in missing roles: invisible copies of the nearest scene's version, so parts fade in place. */
function complete(scenes: Scene[]): Part[][] {
  return scenes.map((sc, i) =>
    ROLES.map((role) => {
      const own = sc[role];
      if (own) return { o: 1, rot: 0, ...own };
      const order = [i - 1, i + 1, i - 2, i + 2].filter((j) => j >= 0 && j < scenes.length);
      const near = order.map((j) => scenes[j][role]).find(Boolean)!;
      const sw = near.w * 0.6;
      const sh = near.h * 0.6;
      return { ...near, x: near.x + (near.w - sw) / 2, y: near.y + (near.h - sh) / 2, w: sw, h: sh, r: Math.min(near.r, sw / 2, sh / 2), rot: near.rot ?? 0, o: 0 };
    }),
  );
}
export const SCENES = complete(RAW);
export const SCENE_COUNT = SCENES.length;

/* ── interpolation & rendering ──────────────────────────────────────────── */
type RGBA = [number, number, number, number];
function parse(c: string): RGBA {
  if (c.startsWith('#')) {
    const h = c.slice(1);
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), 1];
  }
  const m = (c.match(/[\d.]+/g) ?? ['0', '0', '0', '1']).map(Number);
  return [m[0], m[1], m[2], m[3] ?? 1];
}
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (x: number) => x * x * (3 - 2 * x);
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const N = ROLES.length;
const COLORS = SCENES.map((sc) => sc.map((pt) => parse(pt.c)));

/** Interpolated parts between scene `from` and `from + 1`; e = 0…1; t (ms) drives the float. */
export function frameAt(from: number, e: number, t = 0): Part[] {
  const to = Math.min(from + 1, SCENES.length - 1);
  const a = SCENES[from];
  const b = SCENES[to];
  return a.map((pa, i) => {
    const pb = b[i];
    const k = smooth(clamp(e * 1.6 - (i / N) * 0.6)); // parts re-arrange one after another
    const ca = COLORS[from][i];
    const cb = COLORS[to][i];
    const floatW = lerp(pa.f ? 1 : 0, pb.f ? 1 : 0, k);
    const dy = t ? Math.sin(t / 1100 + (i % 5) * 1.3) * 3.2 * floatW : 0;
    return {
      x: lerp(pa.x, pb.x, k),
      y: lerp(pa.y, pb.y, k) + dy,
      w: lerp(pa.w, pb.w, k),
      h: lerp(pa.h, pb.h, k),
      r: lerp(pa.r, pb.r, k),
      rot: lerp(pa.rot ?? 0, pb.rot ?? 0, k),
      o: lerp(pa.o ?? 1, pb.o ?? 1, k),
      c: `rgba(${Math.round(lerp(ca[0], cb[0], k))},${Math.round(lerp(ca[1], cb[1], k))},${Math.round(lerp(ca[2], cb[2], k))},${lerp(ca[3], cb[3], k).toFixed(3)})`,
      s: lerp(pa.s ? 1 : 0, pb.s ? 1 : 0, k) > 0.5,
      f: floatW > 0.5,
    };
  });
}

const n1 = (v: number) => v.toFixed(1);

/** SVG markup for a list of parts (inner content of a 400×400 viewBox). */
export function renderParts(parts: Part[]): string {
  const shadows: string[] = [];
  const shapes: string[] = [];
  for (const pt of parts) {
    const o = pt.o ?? 1;
    if (o < 0.01 || pt.w < 0.5 || pt.h < 0.5) continue;
    const r = Math.min(pt.r, pt.w / 2, pt.h / 2);
    const rot = pt.rot ? ` transform="rotate(${n1(pt.rot)} ${n1(pt.x + pt.w / 2)} ${n1(pt.y + pt.h / 2)})"` : '';
    if (pt.s) shadows.push(`<rect x="${n1(pt.x + 3)}" y="${n1(pt.y + 10)}" width="${n1(pt.w)}" height="${n1(pt.h)}" rx="${n1(r)}" fill="${INK}" fill-opacity="${(0.09 * o).toFixed(3)}"/>`);
    shapes.push(`<rect x="${n1(pt.x)}" y="${n1(pt.y)}" width="${n1(pt.w)}" height="${n1(pt.h)}" rx="${n1(r)}" fill="${pt.c}"${o < 0.995 ? ` opacity="${o.toFixed(3)}"` : ''}${rot}/>`);
  }
  // shadows first (they belong to the floor), then parts in role order
  return `<g class="flat-shadows">${shadows.join('')}</g><g class="flat-parts">${shapes.join('')}</g>`;
}

/** Static markup for scene i (server render, mobile, no-JS). */
export function renderScene(i: number): string {
  return renderParts(frameAt(i, 0));
}
