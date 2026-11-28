/**
 * Liquid Glass material tokens.
 *
 * Each material describes one intentional layer of glass. The same token feeds
 * the native `BlurView` (intensity) and the web `backdrop-filter` (blurPx) so
 * both platforms render the same hierarchy.
 *
 * Semantic variants sit on top of the raw materials:
 * - `subtle`    → thin     (chips, fields, dense list panels)
 * - `regular`   → regular  (default panels; `standard` is kept as its alias)
 * - `clear`     → clear    (lightest transmission: floating rails, secondary chrome)
 * - `prominent` → thick    (mini player, overlays, modal chrome)
 *
 * The optical fields (`refraction*`, `rimLight`, `caustic`) describe how the
 * material interacts with light, not how opaque it is. They are the difference
 * between "frosted panel" and a material that reads as glass: the rim is
 * thinner than the body, so it transmits a clearer, more saturated image, and
 * light concentrates along the bevel.
 *
 * `optics` names how assertively the painted rim is allowed to behave. The
 * values live in `glassOptics` below, so a component never invents its own
 * edge lighting: it multiplies the material's own `rimLight`/`caustic` by the
 * profile for its role.
 */
export type GlassMaterialKey =
  | 'thin'
  | 'regular'
  | 'thick'
  | 'clear'
  | 'navigation'
  | 'player'
  | 'overlay'
  /** The localized lens under the selected tab, not the bar's own body. */
  | 'lens';

export type GlassVariant = 'subtle' | 'standard' | 'regular' | 'clear' | 'prominent';

export const glassVariantMaterial: Record<GlassVariant, GlassMaterialKey> = {
  subtle: 'thin',
  standard: 'regular',
  regular: 'regular',
  clear: 'clear',
  prominent: 'thick',
};

/** How much painted optics a material is allowed to carry. */
export type GlassOpticsKey = 'chip' | 'panel' | 'chrome';

export type GlassOptics = {
  /** Multiplier on `rimLight` where the top edge is brightest. */
  rimTop: number;
  /**
   * Multiplier on `rimLight` at the side midpoints. `0` removes the side
   * strips entirely, which is what keeps small chips cheap to paint.
   */
  rimSide: number;
  /** Multiplier on `caustic` for the bottom edge. */
  rimBottom: number;
  /** Corner glint strength. `0` removes the glints. */
  corner: number;
  /** How far down the side light reaches, as a fraction of the surface height. */
  falloff: number;
};

/**
 * Three optical grades, not six. The chrome grade lights four edges and both
 * top corners; the panel grade drops the corner glints to a hint; the chip
 * grade keeps only a top line and a bottom caustic, because a 34px control
 * cannot show more and should not pay for more paint.
 */
export const glassOptics: Record<GlassOpticsKey, GlassOptics> = {
  chrome: { rimTop: 1, rimSide: 0.34, rimBottom: 0.85, corner: 0.55, falloff: 0.58 },
  panel: { rimTop: 0.8, rimSide: 0.22, rimBottom: 0.6, corner: 0.3, falloff: 0.46 },
  chip: { rimTop: 0.55, rimSide: 0, rimBottom: 0.35, corner: 0, falloff: 0.35 },
};

export type GlassMaterial = {
  /**
   * Native `BlurView` intensity, 0–100, read in each platform's own unit: on
   * iOS it is the fraction of a system material (`62` → 62%), on Android
   * `expo-blur` treats it as a dp blur radius before dividing by
   * `blurReductionFactor` (4). Match the hierarchy, not the number.
   */
  intensity: number;
  /** CSS backdrop blur radius in px for the material body. */
  blurPx: number;
  /** Backdrop saturation for the body, in percent. Recovers colour the blur flattens. */
  saturation: number;
  /** Backdrop luminance multiplier for the body. */
  brightness: number;
  /** Translucent fill layered above the blur. Kept low: the blur holds legibility. */
  tint: string;
  /** Soft outer edge that separates the material from the content behind it. */
  border: string;
  /** Edge thickness in px. */
  borderWidth: number;
  /** Top specular bloom colour; fades to transparent. */
  highlight: string;
  /** How far down the bloom reaches, as a percentage of the surface height. */
  highlightHeight: number;
  shadowColor: string;
  shadowOpacity: number;
  shadowRadius: number;
  shadowOffsetY: number;
  /**
   * Width in px of the rim band, where the material is thinnest. A browser
   * cannot displace the backdrop, so the band is rendered with less blur and
   * more saturation than the body: content peeks through sharper and richer at
   * the edge, which is the visual cue people read as refraction.
   */
  refractionWidth: number;
  /** Backdrop blur inside the rim band. Always lower than `blurPx`. */
  refractionBlurPx: number;
  /** Backdrop saturation inside the rim band. Always higher than `saturation`. */
  refractionSaturation: number;
  /**
   * Magnification of the rim band. A browser cannot displace a backdrop with a
   * filter, but it does sample it through the element's own transform: scaling
   * the thin edge layer reads the backdrop slightly larger and shifts it, which
   * is the optical distortion of a lens rim rather than a painted gradient. Keep
   * it under ~1.06 or text behind the chrome starts to wobble.
   */
  refractionScale: number;
  /**
   * Width of the sharp bevel band at the very edge, in px. This is the strip
   * where the lens is thinnest and the backdrop is most legible; the body
   * starts behind it. Wider than a hairline so the bend can be seen, narrow
   * enough that the body still owns the surface.
   */
  bevelWidth: number;
  /**
   * Backdrop contrast for the body, in percent. A little contrast restores the
   * local structure a wide blur flattens, so the material reads as clear glass
   * over content instead of a fogged box.
   */
  contrast: number;
  /**
   * Tint added while content is passing under the surface. Animated by opacity
   * only, so the material can settle without ever re-running the blur.
   */
  settledTint: string;
  /** Luminous hairline along the top bevel; graded by the optics profile. */
  rimLight: string;
  /** Light travelling through the bottom edge, opposite the top bloom. */
  caustic: string;
  /** Tight contact shadow that grounds a floating surface. */
  contactShadowOpacity: number;
  /** Which painted-rim grade this material uses. */
  optics: GlassOpticsKey;
};

export type GlassMaterials = Record<GlassMaterialKey, GlassMaterial>;
