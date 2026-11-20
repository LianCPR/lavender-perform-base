import { useTheme, type GlassMaterialKey } from '@lavender/design-system';
import { LinearGradient } from 'expo-linear-gradient';
import { Animated } from 'react-native';

import { glassCornerSize, glassOpticsColors } from './glassOptics.shared';

export interface GlassOpticsProps {
  material: GlassMaterialKey;
  /** Painted rim brightens on contact; never animates the material itself. */
  emphasis?: Animated.Value | Animated.AnimatedInterpolation<number>;
}

const layer = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 } as const;

/**
 * The painted optical rim (native).
 *
 * iOS samples its backdrop through `UIVisualEffectView` and Android through the
 * `BlurTargetView`, but neither can re-light the material's own edge, so the rim
 * is painted here instead of sampled — the same geometry as web, with
 * `LinearGradient` standing in for CSS gradients. Corners use a diagonal wash
 * from the corner rather than a true radial; at 36px it reads the same and costs
 * one gradient instead of an extra layer.
 */
export function GlassOptics({ material, emphasis }: GlassOpticsProps) {
  const theme = useTheme();
  const c = glassOpticsColors(theme, material);
  const falloff = c.falloff;

  return (
    <Animated.View pointerEvents="none" style={[layer, emphasis ? { opacity: emphasis } : null]}>
      <LinearGradient
        pointerEvents="none"
        colors={['transparent', c.topSoft, c.topStrong, c.topStrong, c.topSoft, 'transparent']}
        locations={[0, 0.07, 0.3, 0.68, 0.93, 1]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1 }}
      />
      <LinearGradient
        pointerEvents="none"
        colors={[c.lip, 'transparent']}
        locations={[0, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={{ position: 'absolute', top: 1, left: 0, right: 0, height: 3 }}
      />
      <LinearGradient
        pointerEvents="none"
        colors={[c.bottomSoft, c.bottomStrong, c.bottomSoft]}
        locations={[0, 0.55, 1]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 1 }}
      />
      {c.showSides ? (
        <>
          <LinearGradient
            pointerEvents="none"
            colors={[c.sideTop, c.sideMid, 'transparent']}
            locations={[0, falloff, 1]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: 1 }}
          />
          <LinearGradient
            pointerEvents="none"
            colors={[c.rightTop, c.rightMid, 'transparent']}
            locations={[0, falloff, 1]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={{ position: 'absolute', top: 0, bottom: 0, right: 0, width: 1 }}
          />
        </>
      ) : null}
      {c.showCorners ? (
        <>
          <LinearGradient
            pointerEvents="none"
            colors={[c.corner, 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: glassCornerSize,
              height: glassCornerSize,
            }}
          />
          <LinearGradient
            pointerEvents="none"
            colors={[c.corner, 'transparent']}
            start={{ x: 1, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={{
              position: 'absolute',
              top: 0,
              right: 0,
              width: glassCornerSize,
              height: glassCornerSize,
            }}
          />
        </>
      ) : null}
    </Animated.View>
  );
}
