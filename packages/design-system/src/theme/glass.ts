import type { GlassMaterials } from '../tokens/glass';

/**
 * Dark Liquid Glass materials.
 *
 * The page is pure black, so the material cannot rely on a white backdrop to
 * create body. The rule is optical, not decorative: the *blur* and the *rim*
 * carry the material, the paint only holds label contrast. A heavy tint is what
 * turns glass into a dark panel, so every chrome tint here stays low and the
 * brightness/saturation lifts the content underneath instead.
 *
 * Hierarchy:
 * - `thin`/`regular`/`thick` — interactive content glass.
 * - `clear` — the tablet rail, which sits beside content.
 * - `navigation`/`player`/`overlay` — floating chrome over scrolling content.
 * - `lens` — the travelling selection capsule inside the tab bar.
 *
 * Chrome bodies are deliberately clearer than the content materials: the bar
 * must read as a piece of glass floating over the page, not as a dark shelf
 * pasted on top of it. Legibility comes from the rim light, the top bloom and
 * the small text halo in `NavigationItem`, not from opacity.
 */
export const darkGlass: GlassMaterials = {
  thin: {
    intensity: 20, blurPx: 16, saturation: 150, brightness: 1.04,
    tint: 'rgba(20,20,24,0.24)',
    border: 'rgba(255,255,255,0.10)', borderWidth: 0.8,
    highlight: 'rgba(255,255,255,0.10)', highlightHeight: 24,
    shadowColor: '#000000', shadowOpacity: 0.22, shadowRadius: 14, shadowOffsetY: 4,
    refractionWidth: 8, refractionBlurPx: 2.4, refractionSaturation: 190, refractionScale: 1.02, bevelWidth: 2.5,
    contrast: 108, settledTint: 'rgba(0,0,0,0.10)',
    rimLight: 'rgba(255,255,255,0.30)', caustic: 'rgba(255,255,255,0.07)',
    contactShadowOpacity: 0.08, optics: 'chip',
  },
  regular: {
    intensity: 28, blurPx: 22, saturation: 155, brightness: 1.04,
    tint: 'rgba(18,18,22,0.28)',
    border: 'rgba(255,255,255,0.11)', borderWidth: 0.8,
    highlight: 'rgba(255,255,255,0.11)', highlightHeight: 26,
    shadowColor: '#000000', shadowOpacity: 0.26, shadowRadius: 18, shadowOffsetY: 6,
    refractionWidth: 10, refractionBlurPx: 2.6, refractionSaturation: 200, refractionScale: 1.03, bevelWidth: 3,
    contrast: 109, settledTint: 'rgba(0,0,0,0.12)',
    rimLight: 'rgba(255,255,255,0.34)', caustic: 'rgba(255,255,255,0.08)',
    contactShadowOpacity: 0.10, optics: 'panel',
  },
  thick: {
    intensity: 36, blurPx: 26, saturation: 160, brightness: 1.03,
    tint: 'rgba(16,16,20,0.34)',
    border: 'rgba(255,255,255,0.12)', borderWidth: 0.85,
    highlight: 'rgba(255,255,255,0.12)', highlightHeight: 28,
    shadowColor: '#000000', shadowOpacity: 0.32, shadowRadius: 22, shadowOffsetY: 8,
    refractionWidth: 12, refractionBlurPx: 3, refractionSaturation: 205, refractionScale: 1.03, bevelWidth: 3.5,
    contrast: 109, settledTint: 'rgba(0,0,0,0.14)',
    rimLight: 'rgba(255,255,255,0.38)', caustic: 'rgba(255,255,255,0.09)',
    contactShadowOpacity: 0.11, optics: 'panel',
  },
  clear: {
    intensity: 32, blurPx: 30, saturation: 165, brightness: 1.02,
    tint: 'rgba(14,14,18,0.20)',
    border: 'rgba(255,255,255,0.11)', borderWidth: 0.8,
    highlight: 'rgba(255,255,255,0.10)', highlightHeight: 22,
    shadowColor: '#000000', shadowOpacity: 0.34, shadowRadius: 26, shadowOffsetY: 10,
    refractionWidth: 10, refractionBlurPx: 6, refractionSaturation: 220, refractionScale: 1.04, bevelWidth: 3,
    contrast: 110, settledTint: 'rgba(0,0,0,0.10)',
    rimLight: 'rgba(255,255,255,0.40)', caustic: 'rgba(255,255,255,0.09)',
    contactShadowOpacity: 0.10, optics: 'chrome',
  },
  navigation: {
    // Floating bottom chrome. The body is clear glass — the content underneath
    // stays visible and coloured, just diffused — and the silhouette is defined
    // by a thin, bright lens rim instead of a dark fill.
    intensity: 44, blurPx: 44, saturation: 140, brightness: 1.03,
    tint: 'rgba(16,16,20,0.34)',
    border: 'rgba(255,255,255,0.16)', borderWidth: 1,
    highlight: 'rgba(255,255,255,0.14)', highlightHeight: 20,
    shadowColor: '#000000', shadowOpacity: 0.34, shadowRadius: 30, shadowOffsetY: 10,
    refractionWidth: 14, refractionBlurPx: 2, refractionSaturation: 185, refractionScale: 1.045, bevelWidth: 5,
    contrast: 112, settledTint: 'rgba(0,0,0,0.12)',
    rimLight: 'rgba(255,255,255,0.46)', caustic: 'rgba(255,255,255,0.11)',
    contactShadowOpacity: 0.14, optics: 'chrome',
  },
  player: {
    intensity: 40, blurPx: 26, saturation: 150, brightness: 1.05,
    tint: 'rgba(16,16,20,0.30)',
    border: 'rgba(255,255,255,0.13)', borderWidth: 1,
    highlight: 'rgba(255,255,255,0.13)', highlightHeight: 22,
    shadowColor: '#000000', shadowOpacity: 0.32, shadowRadius: 26, shadowOffsetY: 9,
    refractionWidth: 12, refractionBlurPx: 2.4, refractionSaturation: 185, refractionScale: 1.045, bevelWidth: 5,
    contrast: 111, settledTint: 'rgba(0,0,0,0.12)',
    rimLight: 'rgba(255,255,255,0.42)', caustic: 'rgba(255,255,255,0.11)',
    contactShadowOpacity: 0.12, optics: 'chrome',
  },
  overlay: {
    intensity: 62, blurPx: 40, saturation: 150, brightness: 0.98,
    tint: 'rgba(12,12,16,0.46)',
    border: 'rgba(255,255,255,0.13)', borderWidth: 0.9,
    highlight: 'rgba(255,255,255,0.12)', highlightHeight: 30,
    shadowColor: '#000000', shadowOpacity: 0.46, shadowRadius: 36, shadowOffsetY: 14,
    refractionWidth: 12, refractionBlurPx: 5, refractionSaturation: 190, refractionScale: 1.03, bevelWidth: 3,
    contrast: 108, settledTint: 'rgba(0,0,0,0.16)',
    rimLight: 'rgba(255,255,255,0.36)', caustic: 'rgba(255,255,255,0.10)',
    contactShadowOpacity: 0.14, optics: 'chrome',
  },
  // The selected tab: a small piece of lavender-tinted glass floating inside the
  // bar. Its saturation stays close to neutral so the artwork behind it cannot
  // bloom into a coloured orb; the selection reads through the faint tint, the
  // brighter rim and the accent mark, not through amplified background colour.
  lens: {
    intensity: 26, blurPx: 26, saturation: 150, brightness: 1.05,
    tint: 'rgba(196,183,255,0.07)',
    border: 'rgba(255,255,255,0.30)', borderWidth: 1,
    highlight: 'rgba(255,255,255,0.20)', highlightHeight: 30,
    shadowColor: '#000000', shadowOpacity: 0.10, shadowRadius: 8, shadowOffsetY: 2,
    refractionWidth: 10, refractionBlurPx: 1.5, refractionSaturation: 210, refractionScale: 1.05, bevelWidth: 7,
    contrast: 112, settledTint: 'rgba(196,183,255,0.03)',
    rimLight: 'rgba(255,255,255,0.62)', caustic: 'rgba(226,214,255,0.16)',
    contactShadowOpacity: 0.04, optics: 'chrome',
  },
};

/** Dark-only product: the light export is the same material set. */
export const lightGlass: GlassMaterials = darkGlass;
