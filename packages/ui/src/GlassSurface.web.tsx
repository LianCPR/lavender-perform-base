import {
  useIncreasedContrast,
  useReducedMotion,
  useReducedTransparency,
  useTheme,
} from '@lavender/design-system';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, View, type ViewStyle } from 'react-native';

import {
  glassSurfaceFrame,
  glassSurfaceRefractionHighlight,
  glassSurfaceReflection,
  resolveGlassMaterial,
  type GlassSurfaceProps,
  useGlassPress,
  useGlassReflection,
} from './GlassSurface.shared';
import { GlassOptics } from './GlassOptics';
import { liquidRefractionFilter } from './liquidRefraction.web';
import { useChromeSettle } from './motion/ChromeScroll';
import { withAlpha } from './utils/color';

export type { GlassSurfaceProps } from './GlassSurface.shared';

/**
 * Web implementation of the glass primitive.
 *
 * A browser cannot displace a backdrop, so this is an *approximation* of Liquid
 * Glass rather than the system material — Apple's version lenses the content
 * behind the surface per-pixel. What is reproduced here is the layer stack that
 * makes glass read as glass:
 *
 * 1. a refraction band at the rim, rendered thinner (less blur, more
 *    saturation) than the body, so the edge transmits a clearer image;
 * 2. the body material — backdrop blur with recovered colour and luminance;
 * 3. a low flat body tint (the blur, not the paint, provides legibility);
 * 4. a directional specular bloom from a light above the surface;
 * 5. a graded optical rim: a fading top line and lip, side falloff, a bottom
 *    caustic and corner glints, all from one light source above the surface;
 * 6. an optional wash sampled from the artwork behind the surface;
 * 7. a tight contact shadow plus a wide ambient one, so it floats.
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
  // Accepted for API parity: the browser blurs the real backdrop, so there is
  // no target to resolve. It still marks *floating chrome*, which is what opts
  // a surface into the scroll settle and the pointer bloom.
  backdropBlur = false,
  style,
  children,
  ...rest
}: GlassSurfaceProps) {
  const theme = useTheme();
  const reducedMotion = useReducedMotion();
  const reducedTransparency = useReducedTransparency();
  const increasedContrast = useIncreasedContrast();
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
      useNativeDriver: false,
      ...theme.motion.spring.settle,
    });
    animation.start();
    return () => animation.stop();
  }, [entry, materialize, reducedMotion, theme.motion.spring]);
  // Whole-surface chrome should not sweep like a button on hover: only the
  // small interactive glass (fields, chips, icon buttons) catches the light.
  const sweep = key === 'thin' || key === 'regular' || key === 'thick';
  // Chrome — the tab bar and the mini player — is the only glass that reacts to
  // the page scrolling under it and to the pointer resting on it.
  const chrome = backdropBlur;
  // Dark-only product: every material, including floating chrome, uses the
  // dark optical stack. White type sits on the glass in both cases.
  const dark = theme.isDark;
  // Two backdrop passes are the whole cost of the bevel. A device that reports
  // expensive updates (`(update: slow)`, e-ink and some low-end browsers) keeps
  // the body material and drops the second pass instead of dropping frames.
  const [simpleMaterial] = useState(
    () =>
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(update: slow)').matches,
  );
  const bevel = simpleMaterial ? 0 : m.bevelWidth;
  // A real displacement pass over the backdrop: edges pull the content inward
  // instead of only blurring it. Kept on its own layer so browsers without SVG
  // backdrop filters lose the refraction but keep the rest of the material.
  const refraction =
    chrome && !simpleMaterial
      ? liquidRefractionFilter(
          key === 'lens'
            ? { bevel: 0.42, strength: 22, dispersion: 1.4 }
            : key === 'player'
              ? { bevel: 0.26, strength: 13, dispersion: 1.2 }
              : { bevel: 0.28, strength: 15, dispersion: 1 },
        )
      : null;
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
    elevated
      ? `0px ${m.shadowOffsetY}px ${m.shadowRadius}px ${withAlpha(m.shadowColor, m.shadowOpacity)}`
      : '',
    // The contact shadow is what makes the surface sit *above* content instead
    // of being pasted onto it: short, tight and almost invisible on its own.
    elevated
      ? `0px 1px 2px ${withAlpha(m.shadowColor, m.contactShadowOpacity)}`
      : '',
    // The graded rim is painted by `GlassOptics`; a uniform 1px inset here
    // would fight it and turn the edge into a white border.
    // The lower bevel is thicker, so it holds a little shade just inside the
    // edge. Kept light: a deep inner shade is what makes glass look like a dark
    // slab, so only the very bottom lip is dimmed.
    `inset 0px -14px 20px -16px ${dark ? 'rgba(0,0,0,0.40)' : 'rgba(64,48,74,0.14)'}`,
  ].filter(Boolean).join(', ');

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
          {
            boxShadow: elevated
              ? `0px ${m.shadowOffsetY}px ${m.shadowRadius}px ${withAlpha(m.shadowColor, m.shadowOpacity)}`
              : undefined,
          } as unknown as ViewStyle,
          style,
        ]}>
        {children}
      </View>
    );
  }

  const artworkLight = tintColor
    ? {
        backgroundImage: [
          `radial-gradient(58% 132% at 6% 30%, ${withAlpha(tintColor, (dark ? 0.20 : 0.16) * tintOpacity)} 0%, transparent 68%)`,
          `radial-gradient(52% 108% at 95% 88%, ${withAlpha(
            tintSecondary ?? tintColor,
            (dark ? 0.09 : 0.05) * tintOpacity,
          )} 0%, transparent 72%)`,
        ].join(', '),
      }
    : null;

  return (
    <Animated.View
      {...rest}
      onPointerEnter={(event) => {
        rest.onPointerEnter?.(event);
        reflection.onHoverIn();
        animateBloom(1);
      }}
      onPointerLeave={(event) => {
        rest.onPointerLeave?.(event);
        reflection.onHoverOut();
        animateBloom(0);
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
        // The body tint is painted above both backdrop layers, so it is never
        // blurred twice and never stacks with a native shadow.
        { backgroundColor: 'transparent' },
        { boxShadow } as unknown as ViewStyle,
        {
          // Transform is the only animated property: it stays on the compositor,
          // even though the surface sits on a backdrop filter.
          transform: press.transform,
        },
        {
          // Reduced motion removes even the short material cross-fade; the
          // surface still changes state, it just does so instantly.
          transition: reducedMotion
            ? undefined
            : `background-color ${theme.motion.base}ms ${theme.motion.easing.standard}, border-color ${theme.motion.base}ms ${theme.motion.easing.standard}, box-shadow ${theme.motion.base}ms ${theme.motion.easing.standard}`,
        } as unknown as ViewStyle,
        style,
      ]}>
      {/*
       * 1. Refracting bevel. Full-bleed and painted first: the body below covers
       * its centre, so only a `bevelWidth` strip remains around the edge. That
       * strip filters the backdrop at a much lower radius and at a larger scale,
       * which is what makes the edge look like the thin part of a lens instead
       * of a second blur layer. No mask is involved, so every browser clips the
       * same way. Skipped entirely on devices that report expensive updates.
       */}
      {refraction ? (
        <View
          pointerEvents="none"
          style={[
            styles.fill,
            {
              backdropFilter: refraction,
              WebkitBackdropFilter: refraction,
              transform: [{ scale: m.refractionScale }],
            } as unknown as ViewStyle,
          ]}
        />
      ) : null}
      {bevel > 0 ? (
        <View
          pointerEvents="none"
          style={[
            styles.fill,
            {
              backdropFilter: rimFilter(m, dark),
              WebkitBackdropFilter: rimFilter(m, dark),
              // A lens edge reads the backdrop slightly larger. The parent clips
              // this layer, so only the bevel strip survives — and that
              // magnification is real sampling, which is what makes content bend
              // at the edge instead of a gradient being painted over it.
              transform: [{ scale: m.refractionScale }],
            } as unknown as ViewStyle,
          ]}
        />
      ) : null}
      {/* 2. Body material, inset by the bevel so only that strip of the sharp
          layer shows. The blur step between the two is the lens edge itself:
          crisp at the rim, deep in the body. */}
      <View
        pointerEvents="none"
        style={[
          styles.fill,
          {
            margin: bevel,
            borderRadius: Math.max(radius - bevel, 2),
            backdropFilter: bodyFilter(m),
            WebkitBackdropFilter: bodyFilter(m),
            // Optical depth: the wall of the lens, just inside the bevel, so the
            // step from sharp edge to body reads as thickness rather than a seam.
            boxShadow: `inset 0 0 ${Math.max(bevel, 1) * 3}px ${withAlpha(
              dark ? '#000000' : '#3F3348',
              dark ? 0.20 : 0.09,
            )}`,
          } as unknown as ViewStyle,
        ]}
      />
      {/* 3. Body tint — low, neutral, and chosen to hold label contrast. */}
      <View pointerEvents="none" style={[styles.fill, { backgroundColor: m.tint }]} />
      {/* 4. Light above the surface: a soft bloom, strongest at the top edge. */}
      {highlight ? (
        <View
          pointerEvents="none"
          style={[
            styles.fill,
            {
              backgroundImage: `radial-gradient(78% 42% at 50% -6%, ${m.highlight} 0%, transparent 70%)`,
            } as unknown as ViewStyle,
          ]}
        />
      ) : null}
      {/* Materialize: the lensing light ramps up rather than the surface fading
          in. Apple's glass arrives by concentrating light, not by opacity. */}
      {materialize ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.fill,
            {
              opacity: entry.interpolate({ inputRange: [0, 1], outputRange: [0, 0.85] }),
              backgroundImage: `radial-gradient(90% 56% at 50% -8%, ${m.rimLight} 0%, transparent 72%)`,
            } as unknown as ViewStyle,
          ]}
        />
      ) : null}
      {/* 5a. Chrome settles as content scrolls under it. Opacity only: the blur
          is never re-run, so the material changes state for free. */}
      {chrome ? (
        <Animated.View
          pointerEvents="none"
          style={[styles.fill, { opacity: settle, backgroundColor: m.settledTint }]}
        />
      ) : null}
      {/* 5b. Chrome answers the pointer: a restrained bloom from the same light
          source above the surface, never a glow around it. */}
      {chrome ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.fill,
            {
              opacity: bloom.interpolate({
                inputRange: [0, 1],
                outputRange: [0, dark ? 0.35 : 0.6],
              }),
              backgroundImage: `radial-gradient(64% 120% at 50% -2%, ${m.highlight} 0%, transparent 72%)`,
            } as unknown as ViewStyle,
          ]}
        />
      ) : null}
      {/* 5. Material thickness: clear near the top, shaded towards the bottom.
          The body is a lens, so the top wall is the brightest part of it and
          the shading only settles in the last few pixels. */}
      <LinearGradient
        pointerEvents="none"
        colors={dark
          ? ['rgba(255,255,255,0.07)', 'rgba(255,255,255,0.008)', 'rgba(0,0,0,0.10)']
          : ['rgba(255,255,255,0.07)', 'rgba(255,255,255,0.008)', 'rgba(64,48,74,0.05)']}
        locations={[0, 0.46, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={glassSurfaceRefractionHighlight()}
      />
      {/* 5c. Caustic: light that entered at the top leaves through the bottom
          edge. A soft, low band — the optical counterpart to the top bloom. */}
      <View
        pointerEvents="none"
        style={[
          styles.fill,
          {
            backgroundImage: `radial-gradient(72% 46% at 50% 108%, ${m.caustic} 0%, transparent 72%)`,
            opacity: dark ? 0.9 : 0.6,
          } as unknown as ViewStyle,
        ]}
      />
      {/* Interaction energy: light rises inside the material on contact. */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.fill,
          {
            opacity: press.glowOpacity,
            backgroundImage: `radial-gradient(96% 74% at 50% -4%, ${
              dark ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.85)'
            } 0%, transparent 70%)`,
          } as unknown as ViewStyle,
        ]}
      />
      {/* 6. The content behind the glass stains it, instead of a uniform fill. */}
      {artworkLight ? (
        <View pointerEvents="none" style={[styles.fill, artworkLight as unknown as ViewStyle]} />
      ) : null}
      {/* 7. Graded optical rim: four edges, lit from one source above. */}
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
      {children}
    </Animated.View>
  );
}

const AnimatedLinearGradient = Animated.createAnimatedComponent(LinearGradient);

const styles = {
  fill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
} as const;

/**
 * Body material. Saturation recovers the colour that blur flattens; brightness
 * keeps the glass grounded in the luminance of whatever is scrolling under it.
 */
function bodyFilter(m: {
  blurPx: number;
  saturation: number;
  brightness: number;
  contrast: number;
}): string {
  return `blur(${m.blurPx}px) saturate(${m.saturation}%) brightness(${m.brightness}) contrast(${m.contrast}%)`;
}

/**
 * Rim material: the same backdrop, seen through the thin edge of the lens —
 * sharper and more chromatic than the body. The slight luminance lift is what
 * reads as light concentrating at the bevel.
 */
function rimFilter(
  m: {
    refractionBlurPx: number;
    refractionSaturation: number;
    brightness: number;
    contrast: number;
  },
  isDark: boolean,
): string {
  const brightness = Math.min(m.brightness + (isDark ? 0.06 : 0.05), 1.1);
  return `blur(${m.refractionBlurPx}px) saturate(${m.refractionSaturation}%) brightness(${brightness}) contrast(${m.contrast + 4}%)`;
}

