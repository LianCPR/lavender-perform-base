import {
  useIncreasedContrast,
  useReducedMotion,
  useReducedTransparency,
  useTheme,
} from '@lavender/design-system';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';

import { glassBlurTarget } from './GlassBlurTarget';
import { GlassOptics } from './GlassOptics';
import { useChromeSettle } from './motion/ChromeScroll';
import {
  glassSheenEnd,
  glassSheenStart,
  glassSurfaceRefractionHighlight,
  glassSurfaceFrame,
  glassSurfaceReflection,
  glassSurfaceRim,
  glassSurfaceSheen,
  resolveGlassMaterial,
  type GlassSurfaceProps,
  useGlassPress,
  useGlassReflection,
} from './GlassSurface.shared';
import { withAlpha } from './utils/color';

export type { GlassSurfaceProps } from './GlassSurface.shared';

/**
 * The one glass primitive.
 *
 * Native: a real `UIVisualEffectView` material via `BlurView` (the strongest
 * system-backed material Expo exposes — on iOS 26 the system's own material
 * treatment applies, but this is *not* SwiftUI's per-pixel `glassEffect`
 * lensing), a low body tint above it, a graded four-sided rim, a directional
 * sheen and an optional artwork wash.
 *
 * Opacity is deliberately never animated below 1 (Apple's guidance for blur
 * materials). The bevel is painted rather than sampled, because a native blur
 * view cannot re-render its backdrop at a thinner edge.
 */
export function GlassSurface({
  variant,
  material,
  cornerRadius,
  highlight = true,
  edge = true,
  elevated = true,
  tintColor,
  tintSecondary,
  tintOpacity = 1,
  pressed = false,
  materialize = false,
  backdropBlur = false,
  style,
  children,
  ...rest
}: GlassSurfaceProps) {
  const theme = useTheme();
  const reducedMotion = useReducedMotion();
  const reducedTransparency = useReducedTransparency();
  // High contrast means the material may no longer be the only thing keeping
  // text off the artwork, so it falls back to an opaque surface as well.
  const increasedContrast = useIncreasedContrast();
  // Android can only blur a `BlurTargetView`, so floating chrome points at the
  // shell's target. Content glass stays unconfigured on purpose: it is rendered
  // inside that target and would capture itself. Modal overlays do the same —
  // their Android window is not part of the target — so they keep the tint-only
  // fallback instead of asking for a blur that could never render.
  const androidTarget = Platform.OS === 'android' && backdropBlur ? glassBlurTarget : undefined;
  const key = resolveGlassMaterial(variant, material);
  const m = theme.glass[key];
  const radius = cornerRadius ?? theme.radius.glass;
  const reflection = useGlassReflection(theme.motion.slow, reducedMotion);
  const press = useGlassPress(pressed, reducedMotion);
  const entry = useRef(new Animated.Value(materialize ? 0 : 1)).current;
  useEffect(() => {
    if (!materialize) return;
    if (reducedMotion) {
      entry.setValue(1);
      return;
    }
    const animation = Animated.spring(entry, {
      toValue: 1,
      overshootClamping: true,
      useNativeDriver: Platform.OS !== 'web',
      ...theme.motion.spring.settle,
    });
    animation.start();
    return () => animation.stop();
  }, [entry, materialize, reducedMotion, theme.motion.spring]);
  // Whole-surface chrome should not sweep like a button on press: only the
  // small interactive glass (fields, chips, icon buttons) catches the light.
  const sweep = key === 'thin' || key === 'regular' || key === 'thick';
  // Chrome is the only glass that reacts to the page scrolling under it and to
  // contact on the material itself.
  const chrome = backdropBlur;
  // Dark-only product: all glass, including floating chrome, is dark glass.
  const dark = theme.isDark;
  const settle = useChromeSettle();
  const bloom = useRef(new Animated.Value(0)).current;
  const animateBloom = (to: number) => {
    if (!chrome) return;
    if (reducedMotion) {
      bloom.setValue(to);
      return;
    }
    Animated.timing(bloom, {
      toValue: to,
      duration: theme.motion.base,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    }).start();
  };
  const boxShadow = [
    // Wide ambient lift, then a tight contact shadow to ground the surface.
    `0px ${m.shadowOffsetY}px ${m.shadowRadius}px ${withAlpha(m.shadowColor, m.shadowOpacity)}`,
    `0px 1px 2px ${withAlpha(m.shadowColor, m.contactShadowOpacity)}`,
  ].join(', ');

  if (reducedTransparency || increasedContrast) {
    return (
      <View
        {...rest}
        style={[
          glassSurfaceFrame(theme, key, { edge, cornerRadius }),
          {
            backgroundColor: dark ? theme.colors.surface : theme.colors.backgroundElevated,
            borderColor: theme.colors.borderStrong,
          },
          elevated && { boxShadow },
          style,
        ]}>
        {children}
      </View>
    );
  }

  return (
    <Animated.View
      {...rest}
      onPointerEnter={(event) => {
        rest.onPointerEnter?.(event);
        reflection.onHoverIn();
      }}
      onPointerLeave={(event) => {
        rest.onPointerLeave?.(event);
        reflection.onHoverOut();
      }}
      onTouchStart={(event) => {
        rest.onTouchStart?.(event);
        reflection.onTouchStart();
        animateBloom(1);
      }}
      onTouchEnd={(event) => {
        rest.onTouchEnd?.(event);
        reflection.onTouchEnd();
        animateBloom(0);
      }}
      onTouchCancel={(event) => {
        rest.onTouchCancel?.(event);
        reflection.onTouchCancel();
        animateBloom(0);
      }}
      style={[
        glassSurfaceFrame(theme, key, { edge, cornerRadius }),
        elevated && { boxShadow },
        { transform: press.transform },
        style,
      ]}>
      <BlurView
        intensity={m.intensity}
        tint={dark ? 'dark' : 'light'}
        // `sdk31Plus` keeps the efficient RenderNode path and degrades to the
        // tint-only material on older Android, exactly as documented.
        blurMethod={androidTarget ? 'dimezisBlurViewSdk31Plus' : undefined}
        blurTarget={androidTarget}
        // The radius has to reach the native blur layer itself, not only the
        // rounded parent: expo-blur clips the material with this radius, and on
        // Android the parent's clipping alone leaves square blur corners.
        style={[StyleSheet.absoluteFill, { borderRadius: radius }]}
      />
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: m.tint }]} />
      {/* Specular bloom from a light above the surface. */}
      {highlight ? (
        <LinearGradient
          pointerEvents="none"
          colors={[m.highlight, 'transparent']}
          start={glassSheenStart}
          end={glassSheenEnd}
          style={glassSurfaceSheen(theme, key)}
        />
      ) : null}
      {/* Material thickness: clear near the top, shaded towards the bottom. */}
      <LinearGradient
        pointerEvents="none"
        colors={dark
          ? ['rgba(255,255,255,0.04)', 'rgba(255,255,255,0.006)', 'rgba(0,0,0,0.12)']
          : ['rgba(255,255,255,0.045)', 'rgba(255,255,255,0.006)', 'rgba(64,48,74,0.055)']}
        locations={[0, 0.52, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={glassSurfaceRefractionHighlight()}
      />
      {/* Chrome settles while content scrolls under it; opacity only. */}
      {chrome ? (
        <Animated.View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, { opacity: settle, backgroundColor: m.settledTint }]}
        />
      ) : null}
      {/* Chrome answers contact: a restrained bloom from the light above. */}
      {chrome ? (
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            { opacity: bloom.interpolate({ inputRange: [0, 1], outputRange: [0, 0.5] }) },
          ]}>
          <LinearGradient
            colors={[m.highlight, 'transparent']}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 0.8 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      ) : null}
      {/* Interaction energy: light rising inside the material on contact. */}
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { opacity: press.glowOpacity }]}>
        <LinearGradient
          colors={[dark ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.85)', 'transparent']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 0.75 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
      {tintColor ? (
        <LinearGradient
          pointerEvents="none"
          colors={[
            withAlpha(tintColor, (dark ? 0.20 : 0.16) * tintOpacity),
            withAlpha(tintSecondary ?? tintColor, (dark ? 0.08 : 0.05) * tintOpacity),
            'transparent',
          ]}
          locations={[0, 0.5, 1]}
          start={{ x: 0.06, y: 0.2 }}
          end={{ x: 0.94, y: 0.9 }}
          style={glassSurfaceRefractionHighlight()}
        />
      ) : null}
      {edge ? <View pointerEvents="none" style={glassSurfaceRim(theme, key, radius)} /> : null}
      {/* Graded four-sided rim: the material's own light, painted per edge. */}
      {edge ? <GlassOptics material={key} emphasis={press.highlightOpacity} /> : null}
      {sweep ? (
        <AnimatedLinearGradient
          pointerEvents="none"
          colors={dark
            ? ['rgba(255,255,255,0)', 'rgba(255,255,255,0.16)', 'rgba(255,255,255,0)']
            : ['rgba(255,255,255,0)', 'rgba(255,255,255,0.22)', 'rgba(255,255,255,0)']}
          locations={[0, 0.5, 1]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={[glassSurfaceReflection(), reflection.style]}
        />
      ) : null}
      {materialize ? (
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: entry }]}>
          <LinearGradient
            colors={[withAlpha(m.rimLight, 0.5), 'transparent']}
            start={{ x: 0.3, y: 0 }}
            end={{ x: 0.7, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      ) : null}
      {children}
    </Animated.View>
  );
}

const AnimatedLinearGradient = Animated.createAnimatedComponent(LinearGradient);
