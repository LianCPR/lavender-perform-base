import { useReducedMotion, useTheme } from '@lavender/design-system';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Platform,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { GlassSurface } from './GlassSurface';
import { NavigationItem } from './NavigationItem';
import type { NavItem } from './navigation';
import { withAlpha } from './utils/color';

export interface GlassTabBarProps {
  items: NavItem[];
  activeKey: string;
  onSelect: (item: NavItem) => void;
  style?: StyleProp<ViewStyle>;
}

interface TabFrame {
  x: number;
  width: number;
}

/**
 * Floating translucent capsule with one localized lens travelling between tabs.
 *
 * The bar itself is thin, low-blur glass: the page stays readable through it and
 * its only edge is a white highlight. The selected tab adds a *second*, much
 * clearer lens (`lens` material) with its own sharp bevel and saturated rim, so
 * the content under that one slot is bent and brightened while the rest of the
 * bar remains quiet. Both surfaces are measured once and the lens travels on
 * transforms only, which is what makes the morph read as liquid.
 *
 * There is no neon body, ring or outer glow here: the only saturated marks are
 * the selected icon/label and the short accent rule.
 */
export function GlassTabBar({ items, activeKey, onSelect, style }: GlassTabBarProps) {
  const theme = useTheme();
  const reducedMotion = useReducedMotion();
  const itemHeight = theme.layout.tabBarHeight - theme.spacing.sm;
  const [frames, setFrames] = useState<Record<string, TabFrame>>({});
  const [pressedKey, setPressedKey] = useState<string | null>(null);
  const activeFrame = frames[activeKey];

  // Position and a short stretch, both transform-only: the bar never reflows
  // while the lens travels.
  const offset = useRef(new Animated.Value(0)).current;
  const stretch = useRef(new Animated.Value(0)).current;
  const press = useRef(new Animated.Value(0)).current;

  // The lens is under the active tab on the very first frame, not flying in.
  const placed = useRef(false);
  useEffect(() => {
    if (!activeFrame) return;
    if (!placed.current) {
      placed.current = true;
      offset.setValue(activeFrame.x);
      return;
    }
    if (reducedMotion) {
      offset.setValue(activeFrame.x);
      stretch.setValue(0);
      return;
    }
    stretch.stopAnimation();
    const travel = Animated.spring(offset, {
      toValue: activeFrame.x,
      useNativeDriver: Platform.OS !== 'web',
      overshootClamping: true,
      ...theme.motion.spring.travel,
    });
    travel.start();
    const swell = Animated.sequence([
      Animated.timing(stretch, {
        toValue: 1,
        duration: theme.motion.press,
        easing: Easing.bezier(...theme.motion.easingBezier.materialize),
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(stretch, {
        toValue: 0,
        duration: theme.motion.tab - theme.motion.press,
        easing: Easing.bezier(...theme.motion.easingBezier.standard),
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]);
    swell.start();
    return () => {
      travel.stop();
      swell.stop();
    };
  }, [activeFrame, offset, reducedMotion, stretch, theme.motion]);

  useEffect(() => {
    if (reducedMotion) {
      press.setValue(pressedKey ? 1 : 0);
      return;
    }
    const animation = Animated.spring(press, {
      toValue: pressedKey ? 1 : 0,
      overshootClamping: true,
      useNativeDriver: Platform.OS !== 'web',
      ...(pressedKey ? theme.motion.spring.press : theme.motion.spring.settle),
    });
    animation.start();
    return () => animation.stop();
  }, [pressedKey, press, reducedMotion, theme.motion]);

  // A tab change re-energizes the lens from the inside: light blooms at the
  // point of contact and settles as the lens lands. No fade of the material.
  const bloom = useRef(new Animated.Value(0)).current;
  const lastBloomKey = useRef(activeKey);
  useEffect(() => {
    if (lastBloomKey.current === activeKey || reducedMotion) return;
    lastBloomKey.current = activeKey;
    bloom.setValue(0);
    const animation = Animated.sequence([
      Animated.timing(bloom, {
        toValue: 1,
        duration: theme.motion.press,
        easing: Easing.out(Easing.quad),
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(bloom, {
        toValue: 0,
        duration: theme.motion.tab - theme.motion.press,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [activeKey, bloom, reducedMotion, theme.motion]);

  const pressedFrame = pressedKey ? frames[pressedKey] : undefined;
  // The capsule floats inside its slot with a small optical margin, so the bar's
  // own rim stays visible around it and the selection never becomes a slab that
  // fills the whole tab.
  const lensInsetX = 4;
  const lensInsetY = 2;
  const indicatorWidth = Math.max((activeFrame?.width ?? 0) - lensInsetX * 2, 0);

  return (
    <View style={[{ borderRadius: theme.radius.pill }, style]}>
      <GlassSurface
        material="navigation"
        cornerRadius={theme.radius.pill}
        materialize
        // Floating chrome: on Android it samples the shell's shared blur target.
        backdropBlur
        style={{
          height: theme.layout.tabBarHeight,
          paddingHorizontal: theme.spacing.xs,
          justifyContent: 'center',
        }}>
        <View style={{ position: 'relative', height: itemHeight }}>
          {/* One shared optical lens for the bar. It refracts the backdrop under
              the selected slot; it is never a static coloured capsule. */}
          {activeFrame ? (
            <Animated.View
              testID="tab-lens"
              pointerEvents="none"
              style={{
                position: 'absolute',
                left: lensInsetX,
                top: lensInsetY,
                width: indicatorWidth,
                height: itemHeight - lensInsetY * 2,
                borderRadius: theme.radius.pill,
                overflow: 'hidden',
                // `overflow: hidden` alone does not clip the absolutely
                // positioned light layers on web, which left a square patch of
                // tint around the capsule. A real clip path follows the pill.
                ...(Platform.OS === 'web'
                  ? ({ clipPath: 'inset(0 round 999px)' } as unknown as ViewStyle)
                  : null),
                // The capsule stretches along its travel axis and squashes
                // slightly on press: the material flexes, the layout never does.
                transform: [
                  { translateX: offset },
                  {
                    scaleX: stretch.interpolate({
                      inputRange: [0, 1],
                      outputRange: [1, 1.035],
                    }),
                  },
                  { scaleY: press.interpolate({ inputRange: [0, 1], outputRange: [1, 0.975] }) },
                ],
              }}>
              {/*
               * The capsule is painted, not filtered a second time.
               *
               * The bar beneath it already blurred the page, so the selection
               * only needs to *tint and light* that diffused backdrop. A nested
               * `backdrop-filter` here produced a square filter region that the
               * parent's pill clip could not mask (a Chromium compositing
               * limitation), and it cost a third full-screen blur pass. Layering
               * translucent paint over the bar's blur is both artifact-free and
               * cheaper on mobile.
               */}
              <View style={StyleSheet.absoluteFill}>
                {/* The capsule is lavender glass, not a lavender fill: a faint
                    tint, a specular top, one inner rim and a caustic at the
                    bottom. Everything here is near-transparent. */}
                {/* Layered lavender glass: a cool wash at the top-left where
                    light enters, a neutral base, and a faint violet return at
                    the lower edge. All of it translucent. */}
                <View
                  pointerEvents="none"
                  style={[
                    StyleSheet.absoluteFill,
                    {
                      backgroundImage: [
                        'radial-gradient(120% 150% at 18% -20%, rgba(205,196,240,0.13) 0%, rgba(205,196,240,0) 62%)',
                        'radial-gradient(90% 120% at 88% 118%, rgba(158,140,225,0.06) 0%, rgba(158,140,225,0) 58%)',
                      ].join(', '),
                      backgroundColor: 'rgba(172,160,224,0.09)',
                    } as unknown as ViewStyle,
                  ]}
                />
                <LinearGradient
                  pointerEvents="none"
                  colors={[
                    'rgba(255,255,255,0.26)',
                    'rgba(255,255,255,0.03)',
                    'rgba(255,255,255,0)',
                  ]}
                  locations={[0, 0.30, 0.66]}
                  start={{ x: 0.5, y: 0 }}
                  end={{ x: 0.5, y: 1 }}
                  style={StyleSheet.absoluteFill}
                />
                <View
                  pointerEvents="none"
                  style={[
                    StyleSheet.absoluteFill,
                    {
                      borderRadius: theme.radius.pill,
                      borderWidth: 1,
                      borderColor: 'rgba(255,255,255,0.20)',
                    },
                  ]}
                />
                <View
                  pointerEvents="none"
                  style={[
                    StyleSheet.absoluteFill,
                    {
                      backgroundImage:
                        'radial-gradient(64% 42% at 50% 104%, rgba(214,200,255,0.20) 0%, transparent 74%)',
                    } as unknown as ViewStyle,
                  ]}
                />
                {/* Glass wall: light entering at the top leaves through the
                    bottom edge, so the lower lip is faintly brighter instead of
                    shaded. This is what keeps the capsule clear rather than a
                    filled purple button. */}
                <LinearGradient
                  pointerEvents="none"
                  colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0)', 'rgba(255,255,255,0.07)']}
                  locations={[0, 0.72, 1]}
                  start={{ x: 0.5, y: 0 }}
                  end={{ x: 0.5, y: 1 }}
                  style={StyleSheet.absoluteFill}
                />
                {/* Selection energy: a brief neutral glint as the capsule lands,
                    never a coloured halo. */}
                <Animated.View
                  pointerEvents="none"
                  style={[
                    StyleSheet.absoluteFill,
                    { opacity: bloom.interpolate({ inputRange: [0, 1], outputRange: [0, 0.28] }) },
                  ]}>
                  <LinearGradient
                    colors={['rgba(255,255,255,0.45)', 'rgba(255,255,255,0)']}
                    start={{ x: 0.5, y: 0 }}
                    end={{ x: 0.5, y: 0.9 }}
                    style={StyleSheet.absoluteFill}
                  />
                </Animated.View>
              </View>
              {/* No accent rule under the label: at this size a saturated
                  14px bar directly beneath the text reads as a link underline.
                  The capsule, the brighter rim and the accent glyph already
                  say which tab is selected. */}
            </Animated.View>
          ) : null}

          {/* Contact lens: a neutral white bloom under the finger, separate
              from the selection lens and with no coloured border. */}
          {pressedFrame ? (
            <Animated.View
              pointerEvents="none"
              style={{
                position: 'absolute',
                left: pressedFrame.x,
                top: 0,
                width: pressedFrame.width,
                height: itemHeight,
                borderRadius: theme.radius.pill,
                backgroundColor: withAlpha('#FFFFFF', 0.10),
                borderWidth: 1,
                borderColor: withAlpha('#FFFFFF', 0.22),
                overflow: 'hidden',
                opacity: press,
                transform: [
                  {
                    scale: press.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }),
                  },
                ],
              }}>
              <LinearGradient
                colors={['rgba(255,255,255,0.20)', 'transparent']}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 0.8 }}
                style={StyleSheet.absoluteFill}
              />
            </Animated.View>
          ) : null}

          <View
            style={{
              flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              gap: theme.spacing.xxs,
              height: itemHeight,
            }}>
            {items.map((item, index) => (
              <View
                key={item.key}
                style={{ flex: 1, height: itemHeight }}
                onLayout={(event) => {
                  const { x, width } = event.nativeEvent.layout;
                  setFrames((current) => {
                    const previous = current[item.key];
                    if (
                      previous &&
                      Math.abs(previous.x - x) < 0.5 &&
                      Math.abs(previous.width - width) < 0.5
                    ) {
                      return current;
                    }
                    return { ...current, [item.key]: { x, width } };
                  });
                }}>
                <NavigationItem
                  label={item.label}
                  icon={item.icon}
                  activeIcon={item.activeIcon}
                  active={item.key === activeKey}
                  layout="stacked"
                  onPress={() => onSelect(item)}
                  onPressIn={() => setPressedKey(item.key)}
                  onPressOut={() =>
                    setPressedKey((current) => (current === item.key ? null : current))
                  }
                  accessibleIndex={index + 1}
                  accessibleCount={items.length}
                />
              </View>
            ))}
          </View>
        </View>
      </GlassSurface>
    </View>
  );
}
