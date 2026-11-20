import { useTheme, type GlassMaterialKey } from '@lavender/design-system';
import { Animated, View, type ViewStyle } from 'react-native';

import { glassCornerSize, glassOpticsColors } from './glassOptics.shared';

export interface GlassOpticsProps {
  material: GlassMaterialKey;
  /** Painted rim brightens on contact; never animates the material itself. */
  emphasis?: Animated.Value | Animated.AnimatedInterpolation<number>;
}

/**
 * The painted optical rim (web).
 *
 * Four edges, lit from one source above the surface:
 * - a 1px top line, brightest between 30% and 68% and fading before the
 *   corners, so it never reads as a border;
 * - a 2px lip under it that resolves into the body instead of ending in a hard
 *   white step;
 * - side lines that start under the top bevel and are gone by ~60% height,
 *   which is what makes the light look like it wraps a curve;
 * - a soft caustic along the bottom where light passes through the material;
 * - corner glints, clipped by the surface's own radius, so the corners read
 *   slightly hotter than the edges.
 *
 * Everything is a static paint. Only `emphasis` animates, and only its opacity.
 */
export function GlassOptics({ material, emphasis }: GlassOpticsProps) {
  const theme = useTheme();
  const c = glassOpticsColors(theme, material);
  const falloff = `${Math.round(c.falloff * 100)}%`;

  const topLine = `linear-gradient(90deg, transparent 0%, ${c.topSoft} 7%, ${c.topStrong} 30%, ${c.topStrong} 68%, ${c.topSoft} 93%, transparent 100%)`;
  const topLip = `linear-gradient(180deg, ${c.lip} 0%, transparent 100%)`;
  const bottomLine = `linear-gradient(90deg, transparent 0%, ${c.bottomSoft} 18%, ${c.bottomStrong} 46%, ${c.bottomStrong} 62%, ${c.bottomSoft} 86%, transparent 100%)`;
  const leftLine = `linear-gradient(180deg, ${c.sideTop} 0%, ${c.sideMid} ${falloff}, transparent 100%)`;
  const rightLine = `linear-gradient(180deg, ${c.rightTop} 0%, ${c.rightMid} ${falloff}, transparent 100%)`;
  const cornerLeft = `radial-gradient(closest-side at 0% 0%, ${c.corner} 0%, transparent 100%)`;
  const cornerRight = `radial-gradient(closest-side at 100% 0%, ${c.corner} 0%, transparent 100%)`;

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.layer, emphasis ? { opacity: emphasis } : null]}>
      <View style={[styles.top, { backgroundImage: topLine } as unknown as ViewStyle]} />
      <View style={[styles.lip, { backgroundImage: topLip } as unknown as ViewStyle]} />
      <View style={[styles.bottom, { backgroundImage: bottomLine } as unknown as ViewStyle]} />
      {c.showSides ? (
        <>
          <View style={[styles.left, { backgroundImage: leftLine } as unknown as ViewStyle]} />
          <View style={[styles.right, { backgroundImage: rightLine } as unknown as ViewStyle]} />
        </>
      ) : null}
      {c.showCorners ? (
        <>
          <View
            style={[styles.cornerLeft, { backgroundImage: cornerLeft } as unknown as ViewStyle]}
          />
          <View
            style={[styles.cornerRight, { backgroundImage: cornerRight } as unknown as ViewStyle]}
          />
        </>
      ) : null}
    </Animated.View>
  );
}

const styles = {
  layer: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  top: { position: 'absolute', top: 0, left: 0, right: 0, height: 1 },
  // The lip is the thickness of the top edge: two pixels of pure light, then a
  // third where it resolves into the body, so the glass reads as a solid piece
  // rather than a line drawn on a panel.
  lip: { position: 'absolute', top: 1, left: 0, right: 0, height: 3 },
  bottom: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 1 },
  left: { position: 'absolute', top: 0, bottom: 0, left: 0, width: 1 },
  right: { position: 'absolute', top: 0, bottom: 0, right: 0, width: 1 },
  cornerLeft: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: glassCornerSize,
    height: glassCornerSize,
  },
  cornerRight: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: glassCornerSize,
    height: glassCornerSize,
  },
} as const;
