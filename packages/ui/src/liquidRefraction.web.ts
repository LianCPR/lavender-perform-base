/**
 * Web-only refraction for Liquid Glass chrome.
 *
 * A CSS blur only scatters light; Apple's material *bends* it. This builds the
 * same kind of filter the open-source implementations use (rounded-rect SDF →
 * displacement map → `feDisplacementMap`), then exposes it as a CSS filter
 * string for `backdrop-filter`. The map is encoded as a data URI, so there is no
 * runtime DOM injection and no WebGL.
 *
 * Technique references: WWDC25 "Meet Liquid Glass" (lensing, materialize,
 * flex), nikdelvin/liquid-glass (RGB split through three displacement passes)
 * and VII-Cae/hyalite (SDF bevel, inward pull, shaded rim).
 *
 * The filter is applied on a separate layer from the body material. Browsers
 * that do not render SVG backdrop filters simply skip that layer; the existing
 * blur/rim stack stays intact.
 */

const MAP_WIDTH = 256;
const MAP_HEIGHT = 128;

export interface LiquidRefractionOptions {
  /** Width of the bent strip, as a fraction of the surface height (0–0.5). */
  bevel?: number;
  /** Displacement strength in CSS pixels. Keep modest over text. */
  strength?: number;
  /** Per-channel separation in pixels; 0 disables the dispersion passes. */
  dispersion?: number;
}

function displacementMap(bevel: number): string {
  const depth = Math.round(Math.min(Math.max(bevel, 4), 40));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${MAP_WIDTH}" height="${MAP_HEIGHT}" viewBox="0 0 ${MAP_WIDTH} ${MAP_HEIGHT}">
<style>.mix{mix-blend-mode:screen}</style>
<defs>
<linearGradient id="Y" x1="0" x2="0" y1="14%" y2="86%"><stop offset="0%" stop-color="#0F0"/><stop offset="100%" stop-color="#000"/></linearGradient>
<linearGradient id="X" x1="14%" x2="86%" y1="0" y2="0"><stop offset="0%" stop-color="#F00"/><stop offset="100%" stop-color="#000"/></linearGradient>
</defs>
<rect width="100%" height="100%" fill="#808080"/>
<g filter="blur(2px)">
<rect width="100%" height="100%" fill="#000080"/>
<rect width="100%" height="100%" fill="url(#Y)" class="mix"/>
<rect width="100%" height="100%" fill="url(#X)" class="mix"/>
<rect x="${depth}" y="${depth}" width="${MAP_WIDTH - depth * 2}" height="${MAP_HEIGHT - depth * 2}" rx="${depth * 2}" ry="${depth * 2}" fill="#808080" filter="blur(${depth}px)"/>
</g>
</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/** Returns a CSS filter value, or null when refraction cannot be built. */
export function liquidRefractionFilter({
  bevel = 0.24,
  strength = 16,
  dispersion = 1.1,
}: LiquidRefractionOptions = {}): string | null {
  if (typeof encodeURIComponent !== 'function') return null;
  const map = displacementMap(bevel * MAP_HEIGHT);
  const filter = `<svg xmlns="http://www.w3.org/2000/svg" width="${MAP_WIDTH}" height="${MAP_HEIGHT}" viewBox="0 0 ${MAP_WIDTH} ${MAP_HEIGHT}">
<defs><filter id="lens" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB" filterUnits="objectBoundingBox" primitiveUnits="userSpaceOnUse">
<feImage href="${map}" x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="map"/>
<feDisplacementMap in="SourceGraphic" in2="map" scale="${strength + dispersion * 2}" xChannelSelector="R" yChannelSelector="G" result="r"/>
<feColorMatrix in="r" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="cr"/>
<feDisplacementMap in="SourceGraphic" in2="map" scale="${strength + dispersion}" xChannelSelector="R" yChannelSelector="G" result="g"/>
<feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="cg"/>
<feDisplacementMap in="SourceGraphic" in2="map" scale="${strength}" xChannelSelector="R" yChannelSelector="G" result="b"/>
<feColorMatrix in="b" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="cb"/>
<feBlend in="cr" in2="cg" mode="screen" result="rg"/>
<feBlend in="rg" in2="cb" mode="screen"/>
</filter></defs></svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(filter)}")`;
}
