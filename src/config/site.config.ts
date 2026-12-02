/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  SITE CONFIG — the single place for name, contact data, colours and fonts.
 *  Change a value here and it propagates to every page, meta tag, OG image,
 *  manifest and structured-data block on the next build.
 * ─────────────────────────────────────────────────────────────────────────────
 */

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

  /** localStorage key that remembers the chosen language. */
  langStorageKey: 'site.lang',

  /**
   * DESIGN TOKENS — colours & fonts. Injected as CSS custom properties
   * (`--c-paper`, `--font-display`, …) into every page and read by the canvas.
   */
  theme: {
    colors: {
      paper: '#EEEBE3', // page background — warm drawing paper
      paperDeep: '#E3DFD4', // alternate surfaces
      ink: '#121211', // primary text & dark panels
      graphite: '#3A3935', // secondary text (≥ 9:1 on paper)
      mute: '#5F5D57', // tertiary text (≥ 5.5:1 on paper)
      line: 'rgba(18, 18, 17, 0.16)', // hairlines
      signal: '#FF4F00', // accent — "international orange"; graphics, big type, buttons
      signalInk: '#AD3600', // accent for small text on paper (≥ 5:1)
      signalOnInk: '#FF6A26', // accent for text on dark panels
      live: '#1D6B45',
      beta: '#7A4E00',
      soon: '#5F5D57',
    },
    /**
     * Palette of the isometric "exploded view" illustrations (src/lib/iso.ts).
     * Muted, product-engineering colours; the signal orange stays reserved for the
     * part that represents the action / result in each drawing.
     */
    illustration: {
      body: '#1F1E1C', // device bodies, base plates
      graphite: '#3E3D39',
      surface: '#F7F4ED', // screens, rails
      steel: '#7F9DBA',
      sage: '#86B39A',
      ochre: '#E6B95C',
      sand: '#D8D1C1',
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
