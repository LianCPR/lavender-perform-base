/**
 * Fixed appearance for the floating phone/tablet chrome.
 *
 * The chrome is dark glass with white type and a lavender selection. These
 * values are fixed rather than semantic because the material always sits over
 * artwork and must hold contrast regardless of what is behind it.
 */
export const chromeAppearance = {
  // Just bright enough to read as light through the glass, not as neon. The
  // idle tone is deliberately dimmer so the selection has somewhere to go.
  accent: '#D3C7FF',
  text: '#FFFFFF',
  secondaryText: '#B4B4BC',
  idleText: '#8F8F97',
  danger: '#FF8A80',
  hover: 'rgba(255, 255, 255, 0.06)',
  selectedBackground: 'rgba(180, 160, 255, 0.14)',
  halo: 'rgba(0, 0, 0, 0.45)',
  progressTrack: 'rgba(255, 255, 255, 0.16)',
  progressFill: ['#9B7DFF', '#C9BAFF'] as [string, string],
  stroke: 'rgba(255, 255, 255, 0.22)',
} as const;
