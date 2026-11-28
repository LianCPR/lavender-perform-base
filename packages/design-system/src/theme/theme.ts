import type { ArtworkPalette } from '@lavender/shared';
import type { BorderWidth } from '../tokens/border';
import { borderWidth } from '../tokens/border';
import type { GlassMaterials } from '../tokens/glass';
import type { Layout } from '../tokens/layout';
import { layout } from '../tokens/layout';
import type { Motion, Opacity } from '../tokens/motion';
import { motion, opacity } from '../tokens/motion';
import type { Radius } from '../tokens/radius';
import { radius } from '../tokens/radius';
import type { Spacing } from '../tokens/spacing';
import { spacing } from '../tokens/spacing';
import type { Typography } from '../tokens/typography';
import { typography } from '../tokens/typography';
import { darkArtwork } from './artwork';
import type { ThemeColors } from './colors';
import { darkColors } from './colors';
import type { Elevations } from './elevation';
import { darkElevations } from './elevation';
import { darkGlass } from './glass';

/**
 * Lavender is a dark-only product. The scheme type is kept for API stability,
 * but every resolved theme is the pure-black one.
 */
export type AppScheme = 'light' | 'dark';

export interface Theme {
  scheme: AppScheme;
  isDark: boolean;
  colors: ThemeColors;
  glass: GlassMaterials;
  artwork: Record<ArtworkPalette, [string, string]>;
  radius: Radius;
  spacing: Spacing;
  typography: Typography;
  layout: Layout;
  motion: Motion;
  border: BorderWidth;
  elevation: Elevations;
  opacity: Opacity;
}

/** Build the one fully resolved theme. `scheme` is accepted for compatibility. */
export function createTheme(_scheme: AppScheme = 'dark'): Theme {
  return {
    scheme: 'dark',
    isDark: true,
    colors: darkColors,
    glass: darkGlass,
    artwork: darkArtwork,
    radius,
    spacing,
    typography,
    layout,
    motion,
    border: borderWidth,
    elevation: darkElevations,
    opacity,
  };
}
