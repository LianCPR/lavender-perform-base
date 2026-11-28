/**
 * Semantic colors. Components reference these names, never raw hex values.
 *
 * Lavender Music is dark-only by product decision: the entire interface is
 * built from true black, near-black planes and white type. There is no light
 * theme and no white canvas anywhere in the app. `lightColors` is intentionally
 * an alias of the same palette so a stale persisted preference can never paint
 * a white interface.
 *
 * Colour hierarchy:
 * - `background`      #000000 — the canvas.
 * - `backgroundElevated` #050505 — sidebar and docked chrome.
 * - `surface`         #0A0A0A — content cards.
 * - `surfaceMuted`    #111111 — chips, insets, fields.
 * - `surfaceStrong`   #171717 — selected rows, thumbnails.
 *
 * Lavender appears only on accents, progress and selection. Everything else is
 * grayscale.
 */
export interface ThemeColors {
  /** Page background. */
  background: string;
  /** Slightly raised background (sidebar, docked player). */
  backgroundElevated: string;
  /** Card/surface fill for non-glass elements. */
  surface: string;
  /** Muted surface for chips, insets and skeletons. */
  surfaceMuted: string;
  /** Strongest neutral surface (selected rows, thumbnails). */
  surfaceStrong: string;

  text: string;
  textSecondary: string;
  textTertiary: string;
  /** Text drawn on top of an accent fill. */
  textInverse: string;

  border: string;
  borderStrong: string;
  divider: string;

  /** Primary accent (soft lavender). */
  accent: string;
  /** Accessible accent for text and small foreground details. */
  accentText: string;
  /** Vivid accent reserved for the selected tab's glyphs. */
  accentVivid: string;
  /** Secondary accent. */
  accentSoft: string;
  /** High-contrast accent used for filled primary controls. */
  accentStrong: string;
  /** Text/icon color on `accentStrong`. */
  onAccent: string;
  /** Translucent accent used for selected backgrounds. */
  accentSubtle: string;
  /** Two-stop gradient for artwork, progress fills and featured surfaces. */
  accentGradient: [string, string];

  favorite: string;
  progressTrack: string;
  progressFill: [string, string];

  overlay: string;
  scrim: string;
  inputBackground: string;
  shadow: string;

  navActiveBackground: string;
  navActiveText: string;
  navIdleText: string;

  // Interaction states
  /** Neutral hover wash for rows and cards. */
  hover: string;
  /** Neutral pressed wash. */
  pressed: string;
  /** Keyboard focus ring color. */
  focusRing: string;

  // Feedback
  danger: string;
  dangerSubtle: string;
  success: string;

  // Placeholders
  skeleton: string;
  skeletonHighlight: string;
}

export const darkColors: ThemeColors = {
  background: '#000000',
  backgroundElevated: '#050505',
  surface: '#0A0A0A',
  surfaceMuted: '#111111',
  surfaceStrong: '#171717',

  text: '#FFFFFF',
  textSecondary: '#A6A6AE',
  textTertiary: '#71717A',
  textInverse: '#050505',

  border: 'rgba(255, 255, 255, 0.08)',
  borderStrong: 'rgba(255, 255, 255, 0.16)',
  divider: 'rgba(255, 255, 255, 0.06)',

  accent: '#B9A6FF',
  accentText: '#C9BAFF',
  accentVivid: '#C9BAFF',
  accentSoft: '#D8CCFF',
  accentStrong: '#9B7DFF',
  onAccent: '#0A0518',
  accentSubtle: 'rgba(185, 166, 255, 0.12)',
  accentGradient: ['#8B6FE8', '#C9BAFF'],

  favorite: '#C9BAFF',
  progressTrack: 'rgba(255, 255, 255, 0.12)',
  progressFill: ['#9B7DFF', '#C9BAFF'],

  overlay: 'rgba(10, 10, 10, 0.72)',
  scrim: 'rgba(0, 0, 0, 0.72)',
  inputBackground: 'rgba(255, 255, 255, 0.05)',
  shadow: '#000000',

  navActiveBackground: 'rgba(185, 166, 255, 0.12)',
  navActiveText: '#D8CCFF',
  navIdleText: '#8E8E96',

  hover: 'rgba(255, 255, 255, 0.055)',
  pressed: 'rgba(255, 255, 255, 0.09)',
  focusRing: '#B9A6FF',

  danger: '#FF8A80',
  dangerSubtle: 'rgba(255, 138, 128, 0.14)',
  success: '#7EE2B8',

  skeleton: '#111111',
  skeletonHighlight: '#1B1B1B',
};

/** Dark-only product: the "light" export is the same pure-black palette. */
export const lightColors: ThemeColors = darkColors;
