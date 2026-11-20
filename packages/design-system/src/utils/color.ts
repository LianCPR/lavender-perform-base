/** Alpha helpers for building translucent tokens from hex primitives. */
export function withAlpha(color: string, alpha: number): string {
  if (!color.startsWith('#')) return color;

  let hex = color.slice(1);
  if (hex.length === 3) {
    hex = hex
      .split('')
      .map((char) => char + char)
      .join('');
  }
  if (hex.length !== 6) return color;

  const red = Number.parseInt(hex.slice(0, 2), 16);
  const green = Number.parseInt(hex.slice(2, 4), 16);
  const blue = Number.parseInt(hex.slice(4, 6), 16);

  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

/**
 * Scale an existing translucent colour's alpha.
 *
 * The glass tokens are already `rgba(...)` (a rim light is `0.58` white, a
 * caustic is `0.12`), so the optics need to *attenuate* those values rather
 * than replace them: `withAlpha` only understands hex. Both formats are
 * accepted here so a graded edge can be derived from the token instead of
 * introducing another literal colour.
 */
export function scaleAlpha(color: string, factor: number): string {
  if (color.startsWith('#')) return withAlpha(color, factor);

  const match = color.match(/^rgba?\(([^)]+)\)$/i);
  if (!match) return color;

  const parts = match[1].split(',').map((part) => part.trim());
  if (parts.length < 3) return color;

  const [red, green, blue] = parts;
  const base = parts.length > 3 ? Number.parseFloat(parts[3]) : 1;
  const alpha = Math.max(0, Math.min(1, (Number.isFinite(base) ? base : 1) * factor));

  return `rgba(${red}, ${green}, ${blue}, ${Number(alpha.toFixed(4))})`;
}
