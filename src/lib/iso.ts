/**
 * Isometric "exploded view" illustrations for the signal-path section.
 *
 * Three scenes (app → website → automation line) built from the same number of
 * cuboids. Scrolling interpolates every cuboid (position, size, colour) while the
 * camera orbits slightly, so the parts visibly re-assemble into the next object.
 * Pure string rendering → the same code renders on the server (static SVG, works
 * without JS) and in the browser (scroll-scrubbed frames).
 */
import { site } from '../config/site.config';

const P = site.theme.illustration;
const SIGNAL = site.theme.colors.signal;
const INK = site.theme.colors.ink;

/** x/y = footprint centre, z = bottom; w (x), d (y), h (z). `f` = floating part (gently bobs), `g` = assembly guides. */
export interface Box {
  x: number;
  y: number;
  z: number;
  w: number;
  d: number;
  h: number;
  c: string;
  f?: boolean;
  /** draw dashed assembly guides from the corners down to the part below */
  g?: boolean;
  /** number of "text lines" printed on the top face (UI content) */
  t?: number;
}
export interface Scene {
  yaw: number; // degrees
  boxes: Box[];
  /** Dimension line on the floor, in front of the object. */
  dim: { x0: number; x1: number; y: number };
}

const cube = (x: number, y: number, z: number, s: number, c: string, f = false): Box => ({ x, y, z, w: s, d: s, h: s, c, f });

const APP: Scene = {
  yaw: 32,
  dim: { x0: -2.2, x1: 2.2, y: -5.3 },
  boxes: [
    { x: 0, y: 0, z: 0, w: 4.4, d: 8.6, h: 0.45, c: P.body }, // phone body
    { x: 0, y: 0.1, z: 0.45, w: 3.9, d: 8.0, h: 0.06, c: P.surface }, // display
    { x: 0, y: 0.1, z: 1.9, w: 3.9, d: 8.0, h: 0.1, c: P.steel, f: true, g: true }, // exploded UI layer
    { x: 0, y: 1.75, z: 2.0, w: 3.3, d: 2.6, h: 0.2, c: P.surface, f: true, t: 3 }, // summary card
    { x: 0, y: -0.45, z: 2.0, w: 3.3, d: 0.7, h: 0.12, c: P.sand, f: true, t: 1 }, // list rows
    { x: 0, y: -1.35, z: 2.0, w: 3.3, d: 0.7, h: 0.12, c: P.sage, f: true, t: 1 },
    { x: 0, y: -2.25, z: 2.0, w: 3.3, d: 0.7, h: 0.12, c: P.sand, f: true, t: 1 },
    { x: 0.7, y: -3.3, z: 2.0, w: 1.9, d: 0.7, h: 0.3, c: SIGNAL, f: true, t: 1 }, // primary action
    cube(-1.05, 1.75, 3.55, 0.95, P.ochre, true), // app icon, exploded above
    cube(0.95, 3.6, 2.0, 0.22, P.surface, true), // status indicators
    cube(1.3, 3.6, 2.0, 0.22, P.surface, true),
    cube(1.65, 3.6, 2.0, 0.22, P.surface, true),
  ],
};

const WEB: Scene = {
  yaw: 42,
  dim: { x0: -4.7, x1: 4.7, y: -4.1 },
  boxes: [
    { x: 0, y: 0, z: 0, w: 9.4, d: 6.2, h: 0.4, c: P.body }, // window frame
    { x: 0, y: -0.25, z: 0.4, w: 9.0, d: 5.4, h: 0.06, c: P.surface }, // viewport
    { x: 0, y: -0.25, z: 1.75, w: 9.0, d: 5.4, h: 0.1, c: P.sage, f: true, g: true }, // exploded page layer
    { x: -1.65, y: 0.9, z: 1.85, w: 5.0, d: 1.9, h: 0.22, c: P.surface, f: true, t: 3 }, // hero
    { x: -3.0, y: -1.6, z: 1.85, w: 2.5, d: 1.5, h: 0.14, c: P.surface, f: true, t: 2 }, // cards
    { x: 0, y: -1.6, z: 1.85, w: 2.5, d: 1.5, h: 0.14, c: P.sand, f: true, t: 2 },
    { x: 3.0, y: -1.6, z: 1.85, w: 2.5, d: 1.5, h: 0.14, c: P.surface, f: true, t: 2 },
    { x: -2.9, y: -0.3, z: 1.85, w: 1.8, d: 0.55, h: 0.28, c: SIGNAL, f: true, t: 1 }, // call to action
    { x: 2.85, y: 0.9, z: 3.1, w: 2.7, d: 1.9, h: 0.6, c: P.ochre, f: true, g: true }, // image, exploded above
    cube(-4.05, 2.15, 1.85, 0.22, P.surface, true), // window controls
    cube(-3.7, 2.15, 1.85, 0.22, P.surface, true),
    cube(-3.35, 2.15, 1.85, 0.22, P.surface, true),
  ],
};

const FLOW: Scene = {
  yaw: 52,
  dim: { x0: -5.6, x1: 5.6, y: -3.0 },
  boxes: [
    { x: 0, y: 0, z: 0, w: 11.2, d: 4.0, h: 0.3, c: P.body }, // base plate
    { x: 0, y: 0, z: 0.3, w: 9.8, d: 0.55, h: 0.12, c: P.surface }, // conveyor rail
    { x: -4.1, y: 0, z: 0.42, w: 1.6, d: 1.6, h: 1.1, c: P.steel }, // input
    { x: -1.35, y: 0, z: 0.42, w: 1.7, d: 1.7, h: 1.6, c: P.ochre }, // processing
    { x: 1.4, y: 0, z: 0.42, w: 1.7, d: 1.7, h: 2.1, c: P.sage }, // AI step
    { x: 1.4, y: 0, z: 3.4, w: 1.7, d: 1.7, h: 0.16, c: P.sage, f: true, g: true }, // exploded lid
    cube(-2.72, 0, 0.42, 0.45, P.surface), // data packets on the rail
    { x: 4.15, y: 0, z: 0.42, w: 1.6, d: 1.6, h: 1.1, c: SIGNAL }, // result
    cube(2.78, 0, 0.42, 0.45, P.surface),
    cube(-4.1, 0, 2.15, 0.34, P.surface, true), // status LEDs, floating
    cube(-1.35, 0, 2.65, 0.34, P.surface, true),
    cube(4.15, 0, 2.15, 0.34, P.surface, true),
  ],
};

export const SCENES: Scene[] = [APP, WEB, FLOW];
const N = APP.boxes.length;
for (const s of SCENES) if (s.boxes.length !== N) throw new Error('All iso scenes need the same number of boxes');

/* ── colour helpers ─────────────────────────────────────────────────────── */
type RGB = [number, number, number];
const hexToRgb = (hex: string): RGB => {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;
};
const rgb = (c: RGB) => `rgb(${c.map((v) => Math.round(Math.max(0, Math.min(255, v)))).join(',')})`;
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const lum = (c: RGB) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;
const WHITE: RGB = [255, 255, 255];
const BLACK: RGB = [0, 0, 0];

/* ── projection ─────────────────────────────────────────────────────────── */
const PITCH = (30 * Math.PI) / 180;
const SINP = Math.sin(PITCH);
const COSP = Math.cos(PITCH);
// World-fixed light from front-left-above → the visible faces keep their shading while the camera orbits.
const L = (() => {
  const v = [-0.9, -0.35, 1];
  const n = Math.hypot(...v);
  return v.map((x) => x / n);
})();

interface View {
  yaw: number; // radians
  s: number;
  ox: number;
  oy: number;
}
const project = (x: number, y: number, z: number, v: View): [number, number] => {
  const cs = Math.cos(v.yaw);
  const sn = Math.sin(v.yaw);
  const xr = x * cs - y * sn;
  const yr = x * sn + y * cs;
  return [xr * v.s + v.ox, (-yr * SINP - z * COSP) * v.s + v.oy];
};
const depthOf = (x: number, y: number, z: number, yaw: number) => -(x * Math.sin(yaw) + y * Math.cos(yaw)) * COSP + z * SINP;

const SIZE = 400;
const MARGIN = 34;

/** Scale/offset that fits a scene (incl. its dimension line) into the 400×400 viewBox. */
function fit(scene: Scene, yawDeg: number): Omit<View, 'yaw'> {
  const yaw = (yawDeg * Math.PI) / 180;
  const unit: View = { yaw, s: 1, ox: 0, oy: 0 };
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  const add = (x: number, y: number, z: number) => {
    const [px, py] = project(x, y, z, unit);
    minX = Math.min(minX, px);
    maxX = Math.max(maxX, px);
    minY = Math.min(minY, py);
    maxY = Math.max(maxY, py);
  };
  for (const b of scene.boxes) {
    for (const dx of [-0.5, 0.5]) for (const dy of [-0.5, 0.5]) for (const dz of [0, 1]) add(b.x + dx * b.w, b.y + dy * b.d, b.z + dz * b.h);
  }
  add(scene.dim.x0, scene.dim.y, 0);
  add(scene.dim.x1, scene.dim.y, 0);
  const s = Math.min((SIZE - 2 * MARGIN) / (maxX - minX), (SIZE - 2 * MARGIN) / (maxY - minY));
  return { s, ox: SIZE / 2 - ((minX + maxX) / 2) * s, oy: SIZE / 2 - ((minY + maxY) / 2) * s + 6 };
}
const FITS = SCENES.map((sc) => fit(sc, sc.yaw));

/* ── rendering ──────────────────────────────────────────────────────────── */
const pts = (list: [number, number][]) => list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

interface Face {
  n: [number, number, number];
  v: [number, number, number][];
}
function faces(b: Box): Face[] {
  const x0 = b.x - b.w / 2;
  const x1 = b.x + b.w / 2;
  const y0 = b.y - b.d / 2;
  const y1 = b.y + b.d / 2;
  const z0 = b.z;
  const z1 = b.z + b.h;
  return [
    { n: [0, 0, 1], v: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]] },
    { n: [-1, 0, 0], v: [[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]] },
    { n: [1, 0, 0], v: [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]] },
    { n: [0, -1, 0], v: [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]] },
    { n: [0, 1, 0], v: [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]] },
  ];
}

/** Painter's order for axis-aligned boxes: stacked boxes by height, otherwise nearer to the camera last. */
function order(boxes: Box[], yaw: number): number[] {
  const n = boxes.length;
  const after: number[][] = Array.from({ length: n }, () => []);
  const eps = 0.001;
  const sn = Math.sin(yaw);
  const cs = Math.cos(yaw);
  const range = (b: Box) => {
    // footprint extent along the camera depth axis (yr) and across it (xr)
    const corners = [-0.5, 0.5].flatMap((dx) => [-0.5, 0.5].map((dy) => [b.x + dx * b.w, b.y + dy * b.d]));
    const yr = corners.map(([x, y]) => x * sn + y * cs);
    const xr = corners.map(([x, y]) => x * cs - y * sn);
    return { y0: Math.min(...yr), y1: Math.max(...yr), x0: Math.min(...xr), x1: Math.max(...xr) };
  };
  const r = boxes.map(range);
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const a = boxes[i];
      const b = boxes[j];
      if (r[i].x1 < r[j].x0 - eps || r[j].x1 < r[i].x0 - eps) continue; // no overlap on screen width
      let iAfterJ: boolean | null = null;
      if (a.z >= b.z + b.h - eps) iAfterJ = true;
      else if (b.z >= a.z + a.h - eps) iAfterJ = false;
      else if (r[i].y1 <= r[j].y0 + eps) iAfterJ = true; // a is in front
      else if (r[j].y1 <= r[i].y0 + eps) iAfterJ = false;
      if (iAfterJ === null) continue;
      if (iAfterJ) after[i].push(j);
      else after[j].push(i);
    }
  }
  // depth-first topological sort, ties broken by centre depth
  const depth = boxes.map((b) => depthOf(b.x, b.y, b.z + b.h / 2, yaw));
  const idx = [...Array(n).keys()].sort((p, q) => depth[p] - depth[q]);
  const state = new Array(n).fill(0);
  const out: number[] = [];
  const visit = (i: number) => {
    if (state[i] === 2) return;
    if (state[i] === 1) return; // cycle → keep depth order
    state[i] = 1;
    for (const j of after[i]) visit(j);
    state[i] = 2;
    out.push(i);
  };
  for (const i of idx) visit(i);
  return out;
}

type FrameBox = Box & { gw?: number; tn?: number; tw?: number };
export interface Frame {
  boxes: FrameBox[];
  view: View;
  dim: Scene['dim'];
  labels: { text: string; alpha: number }[];
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (x: number) => x * x * (3 - 2 * x);
const clamp = (x: number) => Math.min(1, Math.max(0, x));

/**
 * Interpolated frame between scene `from` and `from + 1`.
 * `e` (0…1) is the morph progress; parts re-assemble one after another (stagger).
 * `t` (ms) drives the gentle float of exploded layers (0 = static).
 */
export function frameAt(from: number, e: number, labels: string[], t = 0): Frame {
  const a = SCENES[from];
  const b = SCENES[Math.min(from + 1, SCENES.length - 1)];
  const fa = FITS[from];
  const fb = FITS[Math.min(from + 1, SCENES.length - 1)];
  const ca = a.boxes.map((x) => hexToRgb(x.c));
  const cb = b.boxes.map((x) => hexToRgb(x.c));
  const boxes = a.boxes.map((ba, i) => {
    const bb = b.boxes[i];
    const k = smooth(clamp(e * 1.6 - (i / N) * 0.6));
    const float = t ? Math.sin(t / 950 + i * 1.7) * 0.07 * lerp(ba.f ? 1 : 0, bb.f ? 1 : 0, k) : 0;
    return {
      x: lerp(ba.x, bb.x, k),
      y: lerp(ba.y, bb.y, k),
      z: lerp(ba.z, bb.z, k) + float,
      w: lerp(ba.w, bb.w, k),
      d: lerp(ba.d, bb.d, k),
      h: lerp(ba.h, bb.h, k),
      c: rgb(mix(ca[i], cb[i], k)),
      gw: lerp(ba.g ? 1 : 0, bb.g ? 1 : 0, k),
      tn: Math.max(ba.t ?? 0, bb.t ?? 0),
      tw: k < 0.5 ? (ba.t ? 1 - k * 2 : 0) : bb.t ? k * 2 - 1 : 0,
    };
  });
  const ee = smooth(clamp(e));
  // camera orbit: interpolate yaw and add a swing during the transition
  const yawDeg = lerp(a.yaw, b.yaw, ee) + Math.sin(ee * Math.PI) * 22;
  const view: View = { yaw: (yawDeg * Math.PI) / 180, s: lerp(fa.s, fb.s, ee), ox: lerp(fa.ox, fb.ox, ee), oy: lerp(fa.oy, fb.oy, ee) };
  const dim = { x0: lerp(a.dim.x0, b.dim.x0, ee), x1: lerp(a.dim.x1, b.dim.x1, ee), y: lerp(a.dim.y, b.dim.y, ee) };
  const la = labels[from] ?? '';
  const lb = labels[Math.min(from + 1, labels.length - 1)] ?? '';
  return {
    boxes,
    view,
    dim,
    labels: from + 1 < SCENES.length ? [{ text: la, alpha: clamp(1 - ee * 2.2) }, { text: lb, alpha: clamp(ee * 2.2 - 1.2) }] : [{ text: la, alpha: 1 }],
  };
}

/** SVG markup (inner content of a 400×400 viewBox) for a frame. */
export function renderFrame(fr: Frame): string {
  const { view: v } = fr;
  const out: string[] = [];

  // 1) floor grid — rotates with the camera, fades towards the edges
  const g: string[] = [];
  const R = 7;
  for (let i = -R; i <= R; i++) {
    const alpha = (0.1 * (1 - Math.abs(i) / (R + 1))).toFixed(3);
    const [ax, ay] = project(i, -R, 0, v);
    const [bx, by] = project(i, R, 0, v);
    const [cx, cy] = project(-R, i, 0, v);
    const [dx, dy] = project(R, i, 0, v);
    g.push(`<line x1="${ax.toFixed(1)}" y1="${ay.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke-opacity="${alpha}"/>`);
    g.push(`<line x1="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${dx.toFixed(1)}" y2="${dy.toFixed(1)}" stroke-opacity="${alpha}"/>`);
  }
  out.push(`<g class="iso-grid" stroke="${INK}" stroke-width="1">${g.join('')}</g>`);

  const visible = fr.boxes.map((b, i) => ({ b, i })).filter(({ b }) => b.w * b.d * b.h > 0.0005);
  const boxes = visible.map((x) => x.b);

  const supportOf = (b: Box) => {
    let support = 0;
    for (const o of boxes) {
      if (o === b) continue;
      const top = o.z + o.h;
      if (top <= b.z + 0.001 && top > support && Math.abs(o.x - b.x) <= o.w / 2 && Math.abs(o.y - b.y) <= o.d / 2) support = top;
    }
    return support;
  };

  // 2) contact shadows, cast on the surface below each floating part
  const sh: string[] = [];
  for (const b of boxes) {
    const support = supportOf(b);
    const gap = b.z - support;
    if (b.z < 0.01) {
      // grounding shadow of parts standing on the floor
      const o = 0.45;
      sh.push(`<polygon points="${pts([project(b.x - b.w / 2 + o, b.y - b.d / 2 - o * 0.6, 0, v), project(b.x + b.w / 2 + o, b.y - b.d / 2 - o * 0.6, 0, v), project(b.x + b.w / 2 + o, b.y + b.d / 2 - o * 0.6, 0, v), project(b.x - b.w / 2 + o, b.y + b.d / 2 - o * 0.6, 0, v)])}" fill="${INK}" fill-opacity="0.09"/>`);
      continue;
    }
    const off = Math.min(0.35, 0.12 + gap * 0.12);
    const x0 = b.x - b.w / 2 + off;
    const x1 = b.x + b.w / 2 + off;
    const y0 = b.y - b.d / 2 - off * 0.6;
    const y1 = b.y + b.d / 2 - off * 0.6;
    const alpha = Math.max(0.06, 0.2 - gap * 0.045).toFixed(3);
    sh.push(`<polygon points="${pts([project(x0, y0, support, v), project(x1, y0, support, v), project(x1, y1, support, v), project(x0, y1, support, v)])}" fill="${INK}" fill-opacity="${alpha}"/>`);
  }

  // 3) boxes in painter's order, three visible faces each, shaded by a fixed light
  const sorted = order(boxes, v.yaw);
  const sn = Math.sin(v.yaw);
  const cs = Math.cos(v.yaw);
  const body: string[] = [];
  for (const k of sorted) {
    const b = boxes[k] as FrameBox;
    // assembly guides: dashed verticals from the part's corners down to what it sits above
    const gw = b.gw ?? 0;
    if (gw > 0.05) {
      const support = supportOf(b);
      if (b.z - support > 0.3) {
        for (const [dx, dy] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]) {
          const [gx0, gy0] = project(b.x + dx * b.w, b.y + dy * b.d, support, v);
          const [gx1, gy1] = project(b.x + dx * b.w, b.y + dy * b.d, b.z, v);
          body.push(`<line x1="${gx0.toFixed(1)}" y1="${gy0.toFixed(1)}" x2="${gx1.toFixed(1)}" y2="${gy1.toFixed(1)}" stroke="${INK}" stroke-opacity="${(0.4 * gw).toFixed(2)}" stroke-dasharray="3 3" vector-effect="non-scaling-stroke"/>`);
        }
      }
    }
    const base = hexToRgbLoose(b.c);
    const dark = lum(base) < 0.22;
    const stroke = rgb(dark ? mix(base, WHITE, 0.22) : mix(base, BLACK, 0.5));
    for (const f of faces(b)) {
      // visible if the face normal points towards the camera (or up)
      const nyr = f.n[0] * sn + f.n[1] * cs;
      if (f.n[2] === 0 && nyr >= -0.0001) continue;
      const dot = f.n[0] * L[0] + f.n[1] * L[1] + f.n[2] * L[2];
      const fill = f.n[2] === 1 ? mix(base, WHITE, dark ? 0.06 : 0.12) : mix(base, BLACK, (1 - (0.6 + 0.4 * Math.max(0, dot))) * (dark ? 0.7 : 0.95));
      // within a box, side faces before the top
      body.push(`<polygon points="${pts(f.v.map(([x, y, z]) => project(x, y, z, v)))}" fill="${rgb(fill)}" stroke="${stroke}" stroke-width="1" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`);
    }
    // UI content printed on the top face: a few "text lines", left-aligned like real copy
    const tn = b.tn ?? 0;
    const tw = b.tw ?? 0;
    if (tn && tw > 0.02) {
      const z = b.z + b.h;
      const ink = rgb(dark || b.c === SIGNAL || lum(base) < 0.55 ? mix(base, WHITE, 0.85) : mix(base, BLACK, 0.55));
      const inset = Math.min(0.28, b.w * 0.1);
      const strip = Math.min(0.12, b.d / (tn * 2 + 1.5));
      const gap = strip * 2.1;
      const top = b.y + (tn === 1 ? strip / 2 : b.d / 2 - inset - strip);
      for (let i = 0; i < tn; i++) {
        const y0 = top - i * gap;
        const len = (b.w - inset * 2) * (i === 0 ? (tn === 1 ? 0.55 : 0.7) : i === 1 ? 0.5 : 0.35);
        const x0 = b.x - b.w / 2 + inset;
        body.push(`<polygon points="${pts([project(x0, y0, z, v), project(x0 + len, y0, z, v), project(x0 + len, y0 - strip, z, v), project(x0, y0 - strip, z, v)])}" fill="${ink}" fill-opacity="${(0.75 * tw).toFixed(2)}"/>`);
      }
    }
  }

  // 4) dimension line on the floor + label
  const d = fr.dim;
  const ext = 0.35;
  const [p0x, p0y] = project(d.x0, d.y, 0, v);
  const [p1x, p1y] = project(d.x1, d.y, 0, v);
  const t0 = project(d.x0, d.y - ext, 0, v);
  const t0b = project(d.x0, d.y + ext, 0, v);
  const t1 = project(d.x1, d.y - ext, 0, v);
  const t1b = project(d.x1, d.y + ext, 0, v);
  const mx = (p0x + p1x) / 2;
  const my = (p0y + p1y) / 2;
  const dims = `<g class="iso-dim" stroke="${INK}" stroke-opacity="0.55" stroke-width="1"><line x1="${p0x.toFixed(1)}" y1="${p0y.toFixed(1)}" x2="${p1x.toFixed(1)}" y2="${p1y.toFixed(1)}"/><line x1="${t0[0].toFixed(1)}" y1="${t0[1].toFixed(1)}" x2="${t0b[0].toFixed(1)}" y2="${t0b[1].toFixed(1)}"/><line x1="${t1[0].toFixed(1)}" y1="${t1[1].toFixed(1)}" x2="${t1b[0].toFixed(1)}" y2="${t1b[1].toFixed(1)}"/></g>`;
  const texts = fr.labels
    .filter((l) => l.alpha > 0.01 && l.text)
    .map((l) => `<text x="${mx.toFixed(1)}" y="${(my + 18).toFixed(1)}" text-anchor="middle" opacity="${l.alpha.toFixed(2)}">${escapeXml(l.text)}</text>`)
    .join('');

  out.push(`<g class="iso-shadows">${sh.join('')}</g>`, `<g class="iso-boxes">${body.join('')}</g>`, dims, texts);
  return out.join('');
}

function hexToRgbLoose(c: string): RGB {
  if (c.startsWith('#')) return hexToRgb(c);
  const m = c.match(/\d+(\.\d+)?/g);
  return (m ? m.slice(0, 3).map(Number) : [0, 0, 0]) as RGB;
}
function escapeXml(s: string) {
  return s.replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]!);
}

/** Static SVG content for scene i (server render, mobile, no-JS). */
export function renderScene(i: number, labels: string[]): string {
  return renderFrame(frameAt(i, 0, labels));
}
