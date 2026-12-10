/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  SITE CONFIG — the single place for name, contact data, colours and fonts.
 *  Change a value here and it propagates to every page, meta tag, OG image,
 *  manifest and structured-data block on the next build.
 * ─────────────────────────────────────────────────────────────────────────────
 */

/**
 * COLOUR PALETTES (light). Every key becomes a CSS variable: paperDeep → --c-paper-deep.
 *   slate — current: cool, technical light grey
 *   paper — ARCHIVED original warm "drawing paper" look. To switch back, set ACTIVE_PALETTE = 'paper'.
 * All text/background pairs are ≥ 4.5:1 (WCAG AA).
 */
const PALETTES = {
  slate: {
    paper: '#F3F4F6', // page background
    paperDeep: '#E5E8EC', // alternate surfaces, hover tints
    ink: '#111318', // primary text, inverted elements
    graphite: '#343944', // secondary text
    mute: '#596070', // tertiary text
    line: 'rgba(17, 19, 24, 0.14)', // hairlines
    signal: '#FF4F00', // accent — actions only
    signalInk: '#B23A00', // accent as small text on the page
    signalOnInk: '#FF6A26', // accent as text on dark panels
    onSignal: '#111318', // text on orange buttons
    live: '#17714A',
    beta: '#7A4E00',
    soon: '#596070',
    panel: '#111318', // dark panels (automation section, footer)
    panelFg: '#F3F4F6',
    panelMute: '#A9AFBA',
    panelLine: 'rgba(243, 244, 246, 0.22)',
    panelLive: '#5FD49A',
    panelBeta: '#F0B44C',
    error: '#B3261E',
    errorBg: '#FBE7E5',
    errorFg: '#7A1A14',
    stage: '#F3F4F6', // background of the illustration frame
  },
  paper: {
    paper: '#EEEBE3',
    paperDeep: '#E3DFD4',
    ink: '#121211',
    graphite: '#3A3935',
    mute: '#5F5D57',
    line: 'rgba(18, 18, 17, 0.16)',
    signal: '#FF4F00',
    signalInk: '#AD3600',
    signalOnInk: '#FF6A26',
    onSignal: '#121211',
    live: '#1D6B45',
    beta: '#7A4E00',
    soon: '#5F5D57',
    panel: '#121211',
    panelFg: '#EEEBE3',
    panelMute: '#B9B6AD',
    panelLine: 'rgba(238, 235, 227, 0.25)',
    panelLive: '#6FD3A0',
    panelBeta: '#F0B44C',
    error: '#B3261E',
    errorBg: '#F6E4E1',
    errorFg: '#7A1A14',
    stage: '#EEEBE3',
  },
} as const;
type Palette = { [K in keyof (typeof PALETTES)['slate']]: string };
const ACTIVE_PALETTE: keyof typeof PALETTES = 'slate';

/** Night mode. Same keys as the light palettes. */
const DARK: Palette = {
  paper: '#0E1014',
  paperDeep: '#171A20',
  ink: '#E8EBF0',
  graphite: '#BFC5CF',
  mute: '#8E96A3',
  line: 'rgba(232, 235, 240, 0.14)',
  signal: '#FF5A1A',
  signalInk: '#FF8A55',
  signalOnInk: '#FF8A55',
  onSignal: '#111318',
  live: '#4FCB8E',
  beta: '#E8B34A',
  soon: '#8E96A3',
  panel: '#171A20',
  panelFg: '#E8EBF0',
  panelMute: '#9AA2AE',
  panelLine: 'rgba(232, 235, 240, 0.16)',
  panelLive: '#5FD49A',
  panelBeta: '#F0B44C',
  error: '#FF8A80',
  errorBg: '#3A1715',
  errorFg: '#FFB4AB',
  stage: '#DCE0E6', // illustrations stay on a light card in dark mode
};

export const site = {
  /** Brand / site name (temporary — see README "Name ändern"). */
  name: 'Kalibra',
  /** Production URL without trailing slash. Used for canonical, hreflang, sitemap, OG. */
  url: 'https://kalibra.de',
  /** Year the site was first published (footer ©). */
  since: 2026,

  owner: {
    name: 'Ihsan Bitirim',
    /** Optional per-language spelling override, e.g. { tr: 'İhsan Bitirim' } */
    localizedName: { tr: 'İhsan Bitirim' } as Partial<Record<'de' | 'en' | 'tr', string>>,
    initials: 'IB',
    city: 'Pforzheim',
    region: 'Baden-Württemberg',
    country: 'DE',
    geo: { lat: 48.8922, lng: 8.6946 },
    /** Optional portrait. Put the file in /public/images/ and set e.g. '/images/portrait.jpg'. */
    photo: '' as string,
  },

  contact: {
    email: 'hallo@kalibra.de', // PLACEHOLDER
    /** Formspree endpoint (https://formspree.io → New form → copy the endpoint). */
    formEndpoint: 'https://formspree.io/f/YOUR_FORM_ID', // PLACEHOLDER
    /** Booking link (Calendly, Cal.com, …). Opened as a normal link — no embed, no cookies. */
    bookingUrl: 'https://calendly.com/your-handle/20min', // PLACEHOLDER
  },

  social: [
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/your-handle' }, // PLACEHOLDER
    { label: 'GitHub', url: 'https://github.com/your-handle' }, // PLACEHOLDER
  ],

  /** Languages: first one is the default. Labels are shown in the language switcher. */
  locales: [
    { code: 'de', label: 'Deutsch', short: 'DE', hreflang: 'de', og: 'de_DE', intl: 'de-DE' },
    { code: 'en', label: 'English', short: 'EN', hreflang: 'en', og: 'en_US', intl: 'en-GB' },
    { code: 'tr', label: 'Türkçe', short: 'TR', hreflang: 'tr', og: 'tr_TR', intl: 'tr-TR' },
  ],

  /** localStorage keys: chosen language, colour theme (light/dark) and effects (on/off). */
  langStorageKey: 'site.lang',
  themeStorageKey: 'site.theme',
  effectsStorageKey: 'site.effects',

  /**
   * DESIGN TOKENS — colours & fonts. Injected as CSS custom properties
   * (`--c-paper`, `--font-display`, …) into every page and read by the canvas.
   * Light palette = theme.colors (the active one of PALETTES), dark = theme.dark.
   */
  theme: {
    colors: PALETTES[ACTIVE_PALETTE],
    dark: DARK,
    palettes: PALETTES,
    /**
     * Palette of the flat illustrations in the signal-path section (src/lib/flat.ts).
     * The signal orange stays reserved for the part that represents the action /
     * result in each drawing.
     */
    illustration: {
      body: '#1B1E24', // device bodies, base plates
      graphite: '#3B404A',
      surface: '#FAFBFC', // screens, rails
      steel: '#6F94C6',
      sage: '#6FB08E',
      ochre: '#EDB548',
      sand: '#D6DBE2',
    },
    fonts: {
      display: "'Archivo', 'Archivo Fallback', Arial, sans-serif",
      text: "'Archivo', 'Archivo Fallback', Arial, sans-serif",
      mono: "'IBM Plex Mono', ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace",
    },
  },
} as const;

export type Locale = (typeof site.locales)[number]['code'];
export const LOCALES = site.locales.map((l) => l.code) as Locale[];
export const DEFAULT_LOCALE: Locale = LOCALES[0];

export function ownerName(lang: Locale): string {
  return site.owner.localizedName[lang] ?? site.owner.name;
}
