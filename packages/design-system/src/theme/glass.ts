import type { GlassMaterials } from '../tokens/glass';

/**
 * Transparent, layered materials shared by native blur and web backdrop blur.
 *
 * The hierarchy is intentionally narrow: chrome (navigation, player) keeps
 * enough body to hold text over artwork, while content-level glass stays close
 * to a lens — a little blur, a little tint, and edge light rather than a fill.
 * `clear` is the exception at the light end: it is the *least* tinted material,
 * for a rail that floats beside content rather than over it.
 *
 * Balance rules, learned the hard way:
 * - The flat fill must stay low (0.16–0.45). A 60%+ white wash over a near-white
 *   page is what turns glass into a grey slab.
 * - Colour comes from saturation in the backdrop, not from paint on the glass.
 * - Depth comes from a thin rim that transmits a clearer image than the body,
 *   a directional top bloom and a tight contact shadow — not from a wider box
 *   shadow or a brighter border.
 * - Edge light is graded, not uniform: `rimLight` is only the *source* colour,
 *   and the optics profile decides how much of it reaches each edge.
 */
export const lightGlass: GlassMaterials = {
  thin: {
    intensity: 24, blurPx: 12, saturation: 165, brightness: 1.02,
    tint: 'rgba(255,255,255,0.22)',
    border: 'rgba(86,74,96,0.10)', borderWidth: 0.8,
    highlight: 'rgba(255,255,255,0.26)', highlightHeight: 26,
    shadowColor: '#514653', shadowOpacity: 0.035, shadowRadius: 10, shadowOffsetY: 3,
    refractionWidth: 6, refractionBlurPx: 2, refractionSaturation: 215, refractionScale: 1.02, bevelWidth: 2,
    contrast: 103, settledTint: 'rgba(250,248,251,0.12)',
    rimLight: 'rgba(255,255,255,0.55)', caustic: 'rgba(255,248,255,0.10)',
    contactShadowOpacity: 0.03, optics: 'chip',
  },
  regular: {
    intensity: 32, blurPx: 16, saturation: 170, brightness: 1.02,
    tint: 'rgba(255,255,255,0.26)',
    border: 'rgba(86,74,96,0.11)', borderWidth: 0.8,
    highlight: 'rgba(255,255,255,0.30)', highlightHeight: 28,
    shadowColor: '#514653', shadowOpacity: 0.045, shadowRadius: 14, shadowOffsetY: 4,
        refractionWidth: 8, refractionBlurPx: 2.5, refractionSaturation: 220, refractionScale: 1.03, bevelWidth: 2.5,
    contrast: 104, settledTint: 'rgba(250,248,251,0.14)',
    rimLight: 'rgba(255,255,255,0.58)', caustic: 'rgba(255,248,255,0.11)',
    contactShadowOpacity: 0.035, optics: 'panel',
  },
  thick: {
    intensity: 42, blurPx: 20, saturation: 175, brightness: 1.03,
    tint: 'rgba(252,250,253,0.34)',
    border: 'rgba(86,74,96,0.12)', borderWidth: 0.85,
    highlight: 'rgba(255,255,255,0.32)', highlightHeight: 30,
    shadowColor: '#514653', shadowOpacity: 0.055, shadowRadius: 16, shadowOffsetY: 5,
    refractionWidth: 10, refractionBlurPx: 3, refractionSaturation: 225, refractionScale: 1.03, bevelWidth: 3,
    contrast: 104, settledTint: 'rgba(250,248,251,0.16)',
    rimLight: 'rgba(255,255,255,0.62)', caustic: 'rgba(255,248,255,0.12)',
    contactShadowOpacity: 0.04, optics: 'panel',
  },
  clear: {
    intensity: 40, blurPx: 26, saturation: 175, brightness: 1.03,
    tint: 'rgba(255,255,255,0.17)',
    border: 'rgba(86,74,96,0.11)', borderWidth: 0.8,
    highlight: 'rgba(255,255,255,0.28)', highlightHeight: 24,
    shadowColor: '#514653', shadowOpacity: 0.07, shadowRadius: 20, shadowOffsetY: 6,
    refractionWidth: 9, refractionBlurPx: 5, refractionSaturation: 235, refractionScale: 1.04, bevelWidth: 3,
    contrast: 105, settledTint: 'rgba(250,248,251,0.12)',
    rimLight: 'rgba(255,255,255,0.62)', caustic: 'rgba(255,248,255,0.13)',
    contactShadowOpacity: 0.035, optics: 'chrome',
  },
  navigation: {
    intensity: 62, blurPx: 30, saturation: 210, brightness: 1.02,
    tint: 'rgba(252,250,253,0.20)',
    border: 'rgba(86,74,96,0.18)', borderWidth: 1,
        highlight: 'rgba(255,255,255,0.16)', highlightHeight: 22,
    shadowColor: '#514653', shadowOpacity: 0.10, shadowRadius: 26, shadowOffsetY: 8,
    refractionWidth: 12, refractionBlurPx: 6, refractionSaturation: 245, refractionScale: 1.05, bevelWidth: 6,
    contrast: 106, settledTint: 'rgba(251,249,252,0.07)',
        rimLight: 'rgba(255,255,255,0.74)', caustic: 'rgba(255,248,255,0.16)',
    contactShadowOpacity: 0.05, optics: 'chrome',
  },
  player: {
    intensity: 60, blurPx: 30, saturation: 205, brightness: 1.02,
    tint: 'rgba(252,250,253,0.20)',
    border: 'rgba(86,74,96,0.17)', borderWidth: 1,
        highlight: 'rgba(255,255,255,0.15)', highlightHeight: 22,
    shadowColor: '#514653', shadowOpacity: 0.10, shadowRadius: 22, shadowOffsetY: 7,
    refractionWidth: 11, refractionBlurPx: 6, refractionSaturation: 240, refractionScale: 1.045, bevelWidth: 5,
    contrast: 105, settledTint: 'rgba(251,249,252,0.07)',
        rimLight: 'rgba(255,255,255,0.70)', caustic: 'rgba(255,248,255,0.15)',
    contactShadowOpacity: 0.05, optics: 'chrome',
  },
  overlay: {
    intensity: 62, blurPx: 40, saturation: 160, brightness: 1.02,
    tint: 'rgba(250,250,251,0.30)',
    border: 'rgba(86,74,96,0.12)', borderWidth: 0.9,
    highlight: 'rgba(255,255,255,0.34)', highlightHeight: 30,
    shadowColor: '#514653', shadowOpacity: 0.09, shadowRadius: 28, shadowOffsetY: 10,
    refractionWidth: 12, refractionBlurPx: 5, refractionSaturation: 220, refractionScale: 1.03, bevelWidth: 3,
    contrast: 103, settledTint: 'rgba(250,248,251,0.14)',
    rimLight: 'rgba(255,255,255,0.62)', caustic: 'rgba(255,248,255,0.12)',
    contactShadowOpacity: 0.04, optics: 'chrome',
  },
};

export const darkGlass: GlassMaterials = {
  thin: {
    intensity: 24, blurPx: 12, saturation: 155, brightness: 0.96,
    tint: 'rgba(30,28,36,0.24)',
    border: 'rgba(255,255,255,0.10)', borderWidth: 0.8,
    highlight: 'rgba(255,255,255,0.10)', highlightHeight: 26,
    shadowColor: '#000000', shadowOpacity: 0.16, shadowRadius: 10, shadowOffsetY: 3,
    refractionWidth: 6, refractionBlurPx: 2, refractionSaturation: 200, refractionScale: 1.02, bevelWidth: 2,
    contrast: 104, settledTint: 'rgba(10,9,14,0.14)',
    rimLight: 'rgba(255,255,255,0.24)', caustic: 'rgba(255,255,255,0.045)',
    contactShadowOpacity: 0.06, optics: 'chip',
  },
  regular: {
    intensity: 32, blurPx: 16, saturation: 158, brightness: 0.95,
    tint: 'rgba(30,28,36,0.30)',
    border: 'rgba(255,255,255,0.11)', borderWidth: 0.8,
    highlight: 'rgba(255,255,255,0.12)', highlightHeight: 28,
    shadowColor: '#000000', shadowOpacity: 0.20, shadowRadius: 14, shadowOffsetY: 4,
        refractionWidth: 8, refractionBlurPx: 2.5, refractionSaturation: 205, refractionScale: 1.03, bevelWidth: 2.5,
    contrast: 105, settledTint: 'rgba(10,9,14,0.16)',
    rimLight: 'rgba(255,255,255,0.26)', caustic: 'rgba(255,255,255,0.05)',
    contactShadowOpacity: 0.07, optics: 'panel',
  },
  thick: {
    intensity: 42, blurPx: 20, saturation: 162, brightness: 0.94,
    tint: 'rgba(28,26,34,0.38)',
    border: 'rgba(255,255,255,0.12)', borderWidth: 0.85,
    highlight: 'rgba(255,255,255,0.14)', highlightHeight: 30,
    shadowColor: '#000000', shadowOpacity: 0.24, shadowRadius: 16, shadowOffsetY: 5,
    refractionWidth: 10, refractionBlurPx: 3, refractionSaturation: 210, refractionScale: 1.03, bevelWidth: 3,
    contrast: 105, settledTint: 'rgba(8,7,12,0.18)',
    rimLight: 'rgba(255,255,255,0.28)', caustic: 'rgba(255,255,255,0.06)',
    contactShadowOpacity: 0.08, optics: 'panel',
  },
  clear: {
    intensity: 38, blurPx: 26, saturation: 165, brightness: 0.94,
    tint: 'rgba(26,24,32,0.22)',
    border: 'rgba(255,255,255,0.12)', borderWidth: 0.8,
    highlight: 'rgba(255,255,255,0.13)', highlightHeight: 24,
    shadowColor: '#000000', shadowOpacity: 0.30, shadowRadius: 22, shadowOffsetY: 7,
    refractionWidth: 9, refractionBlurPx: 5, refractionSaturation: 220, refractionScale: 1.04, bevelWidth: 3,
    contrast: 106, settledTint: 'rgba(10,9,14,0.14)',
    rimLight: 'rgba(255,255,255,0.34)', caustic: 'rgba(255,255,255,0.07)',
    contactShadowOpacity: 0.07, optics: 'chrome',
  },
  navigation: {
    intensity: 62, blurPx: 30, saturation: 200, brightness: 0.94,
    tint: 'rgba(24,22,30,0.30)',
    border: 'rgba(255,255,255,0.16)', borderWidth: 1,
        highlight: 'rgba(255,255,255,0.11)', highlightHeight: 24,
    shadowColor: '#000000', shadowOpacity: 0.34, shadowRadius: 28, shadowOffsetY: 9,
    refractionWidth: 12, refractionBlurPx: 6, refractionSaturation: 230, refractionScale: 1.045, bevelWidth: 3,
    contrast: 108, settledTint: 'rgba(8,7,12,0.10)',
    rimLight: 'rgba(255,255,255,0.38)', caustic: 'rgba(255,255,255,0.08)',
    contactShadowOpacity: 0.10, optics: 'chrome',
  },
  player: {
    intensity: 60, blurPx: 30, saturation: 195, brightness: 0.94,
    tint: 'rgba(24,22,30,0.28)',
    border: 'rgba(255,255,255,0.16)', borderWidth: 1,
        highlight: 'rgba(255,255,255,0.11)', highlightHeight: 22,
    shadowColor: '#000000', shadowOpacity: 0.34, shadowRadius: 24, shadowOffsetY: 8,
    refractionWidth: 11, refractionBlurPx: 6, refractionSaturation: 230, refractionScale: 1.04, bevelWidth: 3,
    contrast: 107, settledTint: 'rgba(8,7,12,0.10)',
    rimLight: 'rgba(255,255,255,0.36)', caustic: 'rgba(255,255,255,0.07)',
    contactShadowOpacity: 0.10, optics: 'chrome',
  },
  overlay: {
    intensity: 62, blurPx: 40, saturation: 158, brightness: 0.94,
    tint: 'rgba(30,30,36,0.34)',
    border: 'rgba(255,255,255,0.14)', borderWidth: 0.9,
    highlight: 'rgba(255,255,255,0.18)', highlightHeight: 30,
    shadowColor: '#000000', shadowOpacity: 0.30, shadowRadius: 30, shadowOffsetY: 10,
        refractionWidth: 12, refractionBlurPx: 5, refractionSaturation: 205, refractionScale: 1.03, bevelWidth: 3,
    contrast: 104, settledTint: 'rgba(10,9,14,0.16)',
    rimLight: 'rgba(255,255,255,0.26)', caustic: 'rgba(255,255,255,0.07)',
    contactShadowOpacity: 0.08, optics: 'chrome',
  },
};
