#!/usr/bin/env node
/**
 * Generates on-brand SVG placeholders (app icons, app screens, portfolio shots)
 * into public/images/. Replace them with real assets later — same file names, or
 * update the paths in src/data/products.json / src/data/work.json.
 *
 *   node scripts/generate-placeholders.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUT = join(process.cwd(), 'public', 'images');
mkdirSync(join(OUT, 'apps'), { recursive: true });
mkdirSync(join(OUT, 'work'), { recursive: true });

const C = { paper: '#EEEBE3', deep: '#E3DFD4', ink: '#121211', mute: '#8C897F', signal: '#FF4F00', green: '#1D6B45' };
const svg = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>\n`;
const bar = (x, y, w, h, fill, r = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const mono = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
const sans = 'Helvetica Neue, Arial, sans-serif';

/* ── App icons (rounded squares, line-drawn marks) ─────────────────────── */
const icons = {
  quittr: svg(96, 96, `${bar(0, 0, 96, 96, C.signal, 22)}
    <path d="M30 18h36v58l-6-5-6 5-6-5-6 5-6-5-6 5z" fill="${C.paper}" stroke="${C.ink}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M38 32h20M38 42h14M38 52h20" stroke="${C.ink}" stroke-width="2.5"/>`),
  vokabo: svg(96, 96, `${bar(0, 0, 96, 96, C.ink, 22)}
    <rect x="24" y="30" width="40" height="30" fill="none" stroke="${C.mute}" stroke-width="2.5" transform="rotate(-8 44 45)"/>
    <rect x="32" y="36" width="40" height="30" fill="${C.ink}" stroke="${C.paper}" stroke-width="2.5"/>
    <path d="M40 46h18M40 54h12" stroke="${C.paper}" stroke-width="2.5"/><path d="M58 70l6 6 10-12" stroke="${C.signal}" stroke-width="3" fill="none"/>`),
  tagwerk: svg(96, 96, `${bar(0, 0, 96, 96, C.deep, 22)}
    <path d="M22 58a26 26 0 0 1 52 0" fill="none" stroke="${C.ink}" stroke-width="2.5"/>
    <path d="M48 24v8M28 34l5 5M68 34l-5 5" stroke="${C.ink}" stroke-width="2.5"/>
    ${bar(20, 66, 18, 6, C.ink, 1)}${bar(42, 66, 12, 6, C.signal, 1)}${bar(58, 66, 18, 6, C.ink, 1)}`),
  voltlog: svg(96, 96, `${bar(0, 0, 96, 96, C.green, 22)}
    <path d="M20 66l14-14 10 8 14-20 18 12" fill="none" stroke="${C.paper}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M52 18l-8 16h10l-8 16" fill="none" stroke="${C.signal}" stroke-width="3" stroke-linejoin="round"/>`),
};

/* ── App screens (360×640, skeleton UI — language-neutral) ─────────────── */
function phone(accent, body, dark = false) {
  const bg = dark ? C.ink : C.paper;
  const fg = dark ? C.paper : C.ink;
  return svg(360, 640, `${bar(0, 0, 360, 640, bg, 0)}
    <text x="24" y="30" font-family="${mono}" font-size="13" fill="${fg}">9:41</text>
    ${bar(292, 20, 44, 12, 'none')}<rect x="300" y="20" width="36" height="12" rx="2" fill="none" stroke="${fg}" stroke-width="1.5"/>${bar(303, 23, 24, 6, fg, 1)}
    ${bar(24, 64, 120, 10, fg)}${bar(300, 58, 36, 22, accent, 4)}
    ${body(fg, bg)}`);
}

const screens = {
  'quittr-screen-1': phone(C.signal, (fg) => `
    <text x="24" y="132" font-family="${mono}" font-size="12" fill="${C.mute}">Σ 2026</text>
    <text x="24" y="176" font-family="${sans}" font-weight="700" font-size="42" fill="${fg}">1 284,50 €</text>
    ${bar(24, 196, 312, 1, C.mute)}
    ${[0, 1, 2, 3, 4, 5].map((i) => `${bar(24, 224 + i * 58, 40, 40, i % 2 ? C.deep : '#F7D9C9', 8)}${bar(78, 230 + i * 58, 150 - i * 12, 10, fg)}${bar(78, 248 + i * 58, 90, 8, C.mute)}${bar(270, 236 + i * 58, 66, 10, fg)}`).join('')}
    <circle cx="180" cy="590" r="30" fill="${C.signal}"/><rect x="166" y="580" width="28" height="20" rx="4" fill="none" stroke="${C.ink}" stroke-width="2.5"/><circle cx="180" cy="590" r="5" fill="none" stroke="${C.ink}" stroke-width="2.5"/>`),
  'quittr-screen-2': phone(C.signal, (fg) => `
    ${bar(24, 110, 312, 420, '#2A2A27', 10)}
    <path d="M110 150h140v320l-14-10-14 10-14-10-14 10-14-10-14 10-14-10-14 10-14-10-14 10z" fill="${C.paper}"/>
    ${[0, 1, 2, 3, 4].map((i) => `${bar(130, 190 + i * 30, 70 + (i % 3) * 18, 8, C.mute)}${bar(212, 190 + i * 30, 22, 8, C.ink)}`).join('')}
    ${bar(130, 360, 100, 12, C.ink)}
    <path d="M96 140h22M96 140v22M264 140h-22M264 140v22M96 484h22M96 484v-22M264 484h-22M264 484v-22" stroke="${C.signal}" stroke-width="3" fill="none"/>
    ${bar(196, 348, 60, 34, 'none')}<rect x="122" y="352" width="118" height="28" fill="none" stroke="${C.signal}" stroke-width="2"/>
    ${bar(24, 556, 312, 52, C.signal, 8)}${bar(130, 578, 100, 8, C.ink)}`),
  'vokabo-screen-1': phone(C.ink, (fg) => `
    ${bar(24, 112, 312, 8, C.deep, 4)}${bar(24, 112, 190, 8, C.signal, 4)}
    <rect x="24" y="150" width="312" height="300" rx="10" fill="#fff" stroke="${fg}" stroke-width="1.5"/>
    ${bar(56, 230, 210, 22, fg)}${bar(56, 270, 140, 10, C.mute)}
    ${bar(56, 330, 248, 8, C.mute)}${bar(56, 348, 220, 8, C.mute)}${bar(56, 366, 160, 8, C.mute)}
    ${bar(110, 330, 70, 8, C.signal)}
    ${bar(24, 490, 150, 56, C.deep, 8)}${bar(186, 490, 150, 56, C.ink, 8)}${bar(62, 514, 74, 8, fg)}${bar(224, 514, 74, 8, C.paper)}`),
  'vokabo-screen-2': phone(C.ink, (fg) => `
    ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => `${bar(24, 120 + i * 30, 312 - ((i * 37) % 90), 9, C.mute)}`).join('')}
    ${bar(120, 150, 64, 9, fg)}<rect x="116" y="164" width="72" height="2" fill="${C.signal}"/>
    ${bar(60, 270, 92, 9, fg)}<rect x="56" y="284" width="100" height="2" fill="${C.signal}"/>
    ${bar(180, 390, 70, 9, fg)}<rect x="176" y="404" width="78" height="2" fill="${C.signal}"/>
    ${bar(24, 520, 312, 72, C.ink, 10)}${bar(44, 542, 120, 10, C.paper)}${bar(44, 562, 180, 8, C.mute)}
    <circle cx="306" cy="556" r="16" fill="${C.signal}"/><path d="M299 556h14M306 549v14" stroke="${C.ink}" stroke-width="2.5"/>`),
  'tagwerk-screen-1': phone(C.signal, (fg) => `
    ${[8, 9, 10, 11, 12, 13, 14, 15, 16, 17].map((h, i) => `<text x="24" y="${138 + i * 46}" font-family="${mono}" font-size="11" fill="${C.mute}">${String(h).padStart(2, '0')}:00</text>${bar(76, 134 + i * 46, 260, 1, C.deep)}`).join('')}
    ${bar(84, 142, 240, 70, C.ink, 6)}${bar(98, 158, 120, 9, C.paper)}${bar(98, 176, 70, 7, C.mute)}
    ${bar(84, 222, 240, 30, 'none')}<rect x="84" y="222" width="240" height="30" rx="6" fill="none" stroke="${C.mute}" stroke-dasharray="4 4"/>
    ${bar(84, 262, 240, 110, '#F7D9C9', 6)}<rect x="84" y="262" width="4" height="110" fill="${C.signal}"/>${bar(100, 278, 150, 9, fg)}${bar(100, 296, 96, 7, C.mute)}
    ${bar(84, 400, 240, 60, C.deep, 6)}${bar(100, 416, 130, 9, fg)}
    ${bar(84, 488, 240, 90, C.ink, 6)}${bar(98, 504, 110, 9, C.paper)}`),
  'tagwerk-screen-2': phone(C.signal, (fg) => `
    <rect x="24" y="110" width="312" height="220" rx="8" fill="#fff" stroke="${fg}" stroke-width="1.5"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => bar(44, 136 + i * 28, 260 - ((i * 53) % 120), 8, C.mute)).join('')}
    <path d="M180 346v40M168 374l12 12 12-12" stroke="${C.signal}" stroke-width="2.5" fill="none"/>
    ${[0, 1, 2, 3].map((i) => `<rect x="24" y="${402 + i * 52}" width="312" height="42" rx="6" fill="${i === 0 ? C.ink : C.deep}"/>${bar(44, 418 + i * 52, 150 - i * 18, 9, i === 0 ? C.paper : fg)}${bar(276, 418 + i * 52, 40, 9, i === 0 ? C.signal : C.mute)}`).join('')}`),
  'voltlog-screen-1': phone(C.green, (fg) => `
    <text x="24" y="132" font-family="${mono}" font-size="12" fill="${C.mute}">€ / 100 km</text>
    <text x="24" y="178" font-family="${sans}" font-weight="700" font-size="44" fill="${fg}">5,82</text>
    ${bar(24, 210, 312, 210, '#fff', 8)}
    ${[60, 92, 74, 120, 88, 140, 104].map((h, i) => bar(46 + i * 40, 400 - h, 22, h, i === 5 ? C.signal : C.green, 2)).join('')}
    ${bar(40, 400, 280, 1, C.mute)}
    ${[0, 1].map((i) => `${bar(24, 452 + i * 64, 312, 52, C.deep, 8)}${bar(42, 468 + i * 64, 110, 9, fg)}${bar(42, 484 + i * 64, 70, 7, C.mute)}${bar(266, 470 + i * 64, 52, 12, C.green)}`).join('')}`, false),
  'voltlog-screen-2': phone(C.green, (fg) => `
    ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<circle cx="44" cy="${140 + i * 62}" r="14" fill="${i === 0 ? C.signal : C.green}"/><path d="M46 ${132 + i * 62}l-5 9h6l-5 9" stroke="${C.paper}" stroke-width="2" fill="none"/>${bar(72, 132 + i * 62, 140 - (i % 3) * 20, 9, fg)}${bar(72, 150 + i * 62, 90, 7, C.mute)}${bar(282, 134 + i * 62, 54, 11, fg)}${bar(24, 168 + i * 62, 312, 1, C.deep)}`).join('')}
    ${bar(24, 576, 312, 40, C.green, 8)}${bar(130, 592, 100, 8, C.paper)}`),
};

/* ── Portfolio shots (1200×900 website mock-ups, each with its own identity) ── */
function site(theme, name, body) {
  return svg(1200, 900, `${bar(0, 0, 1200, 900, theme.bg, 0)}
    <text x="64" y="72" font-family="${theme.font}" font-weight="700" font-size="26" fill="${theme.fg}">${name}</text>
    ${[0, 1, 2, 3].map((i) => bar(700 + i * 110, 58, 80, 10, theme.muted)).join('')}
    ${bar(1110, 46, 0, 0, 'none')}
    ${body(theme)}`);
}
const work = {
  'praxis-lindenhof': site({ bg: '#E4EAE1', fg: '#22382B', muted: '#9DB0A0', font: sans }, 'Lindenhof', (t) => `
    ${bar(64, 190, 520, 40, t.fg)}${bar(64, 246, 430, 40, t.fg)}${bar(64, 318, 400, 12, t.muted)}${bar(64, 340, 360, 12, t.muted)}
    ${bar(64, 400, 210, 58, t.fg, 29)}${bar(96, 424, 146, 10, '#E4EAE1')}
    <circle cx="900" cy="330" r="220" fill="#C9D6C6"/><circle cx="900" cy="330" r="150" fill="none" stroke="${t.fg}" stroke-width="2"/>
    ${[0, 1, 2].map((i) => `${bar(64 + i * 372, 620, 340, 200, '#F4F7F2', 12)}${bar(96 + i * 372, 660, 160, 14, t.fg)}${bar(96 + i * 372, 690, 240, 10, t.muted)}${bar(96 + i * 372, 710, 200, 10, t.muted)}`).join('')}`),
  'holzwerk-enz': site({ bg: '#211A14', fg: '#F1E6D6', muted: '#7A6650', font: 'Georgia, serif' }, 'Holzwerk Enz', (t) => `
    ${bar(64, 170, 640, 54, t.fg)}${bar(64, 238, 420, 54, '#C98B4E')}
    ${bar(64, 330, 380, 12, t.muted)}${bar(64, 352, 320, 12, t.muted)}
    ${[0, 1, 2, 3, 4, 5].map((i) => bar(64 + (i % 3) * 362, 430 + Math.floor(i / 3) * 220, 340, 200, ['#5A4330', '#8A6440', '#3B2E22', '#A97A4D', '#4A3828', '#6E5236'][i], 4)).join('')}`),
  'kanzlei-demir': site({ bg: '#F4F1EA', fg: '#1C2A44', muted: '#A9A79F', font: 'Georgia, serif' }, 'Demir &amp; Partner', (t) => `
    ${bar(64, 150, 1072, 1, t.fg)}
    ${bar(64, 210, 600, 46, t.fg)}${bar(64, 268, 480, 46, t.fg)}
    ${bar(64, 350, 420, 12, t.muted)}${bar(64, 372, 380, 12, t.muted)}
    <text x="1136" y="250" text-anchor="end" font-family="${mono}" font-size="22" fill="${t.fg}">DE · EN · TR</text>
    ${[0, 1, 2].map((i) => `${bar(64 + i * 362, 470, 340, 1, t.fg)}<text x="${64 + i * 362}" y="520" font-family="Georgia, serif" font-size="56" fill="#B08D57">0${i + 1}</text>${bar(64 + i * 362, 560, 220, 16, t.fg)}${bar(64 + i * 362, 596, 300, 10, t.muted)}${bar(64 + i * 362, 616, 260, 10, t.muted)}${bar(64 + i * 362, 636, 280, 10, t.muted)}`).join('')}
    ${bar(64, 740, 1072, 96, t.fg, 2)}${bar(100, 780, 300, 14, '#F4F1EA')}${bar(950, 772, 150, 34, '#B08D57', 2)}`),
  'cafe-nordstadt': site({ bg: '#FFF3E3', fg: '#2B1B12', muted: '#D2B79B', font: sans }, 'Café Nordstadt', (t) => `
    <circle cx="300" cy="420" r="230" fill="#D9432B"/>
    <text x="300" y="440" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="64" fill="#FFF3E3">Nordstadt</text>
    ${[0, 1, 2, 3, 4, 5].map((i) => `${bar(640, 190 + i * 92, 300, 16, t.fg)}${bar(640, 218 + i * 92, 220, 10, t.muted)}<text x="1136" y="${206 + i * 92}" text-anchor="end" font-family="${mono}" font-size="22" fill="#D9432B">${(3.2 + i * 0.6).toFixed(1).replace('.', ',')}</text>${bar(640, 250 + i * 92, 496, 1, t.muted)}`).join('')}
    ${bar(64, 760, 240, 60, t.fg, 30)}${bar(104, 786, 160, 10, '#FFF3E3')}`),
};

for (const [name, content] of Object.entries(icons)) writeFileSync(join(OUT, 'apps', `${name}-icon.svg`), content);
for (const [name, content] of Object.entries(screens)) writeFileSync(join(OUT, 'apps', `${name}.svg`), content);
for (const [name, content] of Object.entries(work)) writeFileSync(join(OUT, 'work', `${name}.svg`), content);
console.log(`✓ ${Object.keys(icons).length} icons, ${Object.keys(screens).length} screens, ${Object.keys(work).length} portfolio shots → public/images/`);
