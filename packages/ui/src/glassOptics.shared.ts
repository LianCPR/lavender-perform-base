import {
  glassOptics,
  scaleAlpha,
  type GlassMaterialKey,
  type Theme,
} from '@lavender/design-system';

/**
 * Colours for the painted optical rim, derived from the material's own tokens.
 *
 * Nothing here is a new colour: the top edge is `rimLight` at full strength in
 * the middle and attenuated at the ends, the sides are a dimmer slice of the
 * same light that fades before it reaches the bottom, and the bottom is
 * `caustic`. The grade comes from the material's `optics` profile, so a chip
 * never pays for corner glints and chrome always gets them.
 */
export interface GlassOpticsColors {
  /** Brightest point of the top edge. */
  topStrong: string;
  /** Where the top edge fades out. */
  topSoft: string;
  /** Start of the soft lip just under the top edge. */
  lip: string;
  /** Bottom edge, strongest at the middle. */
  bottomStrong: string;
  bottomSoft: string;
  sideTop: string;
  sideMid: string;
  /** The right edge is lit from the same source, so it is a little dimmer. */
  rightTop: string;
  rightMid: string;
  corner: string;
  /** Fraction of the height at which the side light has faded. */
  falloff: number;
  showSides: boolean;
  showCorners: boolean;
}

export function glassOpticsColors(theme: Theme, material: GlassMaterialKey): GlassOpticsColors {
  const m = theme.glass[material];
  const o = glassOptics[m.optics];

  return {
    topStrong: scaleAlpha(m.rimLight, o.rimTop),
    topSoft: scaleAlpha(m.rimLight, o.rimTop * 0.32),
    lip: scaleAlpha(m.rimLight, o.rimTop * 0.24),
    bottomStrong: scaleAlpha(m.caustic, o.rimBottom),
    bottomSoft: scaleAlpha(m.caustic, o.rimBottom * 0.5),
    sideTop: scaleAlpha(m.rimLight, o.rimSide),
    sideMid: scaleAlpha(m.rimLight, o.rimSide * 0.45),
    rightTop: scaleAlpha(m.rimLight, o.rimSide * 0.66),
    rightMid: scaleAlpha(m.rimLight, o.rimSide * 0.3),
    corner: scaleAlpha(m.rimLight, o.corner),
    falloff: o.falloff,
    showSides: o.rimSide > 0,
    showCorners: o.corner > 0,
  };
}

/** Size of the corner glint square, in px. Large enough to follow the curve. */
export const glassCornerSize = 36;
