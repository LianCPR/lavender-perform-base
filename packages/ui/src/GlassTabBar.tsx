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
 * Pill-shaped floating tab bar with a single travelling selection lens.
 *
 * Apple renders a glass container whose shapes morph into one another rather
 * than four separate highlights. The same idea is reproduced here with shared
 * geometry: the bar measures each tab once, then one indicator springs between
 * measured frames. It stretches slightly along the direction of travel so the
 * material reads as liquid in motion.
 *
 * The bar is the one neon object in the app: a dark violet glass tube with a
 * saturated ring, an outer glow and neon typography. The page behind it is
 * plain white or plain black, so the bar is the only light on the canvas — the
 * glow is the material's edge, not a decorative halo around a neutral pill.
 */
export function GlassTabBar({ items, activeKey, onSelect, style }: GlassTabBarProps) {
  const theme = useTheme();
  const reducedMotion = useReducedMotion();
  const itemHeight = theme.layout.tabBarHeight - theme.spacing.sm;
  const [frames, setFrames] = useState<Record<string, TabFrame>>({});
  const [pressedKey, setPressedKey] = useState<string | null>(null);
  const activeFrame = frames[activeKey];

  // Two values, not a layout animation: position and a short stretch. Both are
  // transform-only, so the bar never reflows while it travels.
  const offset = useRef(new Animated.Value(0)).current;
  const stretch = useRef(new Animated.Value(0)).current;
  const press = useRef(new Animated.Value(0)).current;

  // Initial placement is instant: the lens must be under the active tab on the
  // first frame, not fly in from the left edge.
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
    // A quick swell that peaks while the lens is in flight and is gone by the
    // time it lands; it is what makes the movement read as morphing.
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

  const pressedFrame = pressedKey ? frames[pressedKey] : undefined;
  const indicatorWidth = activeFrame?.width ?? 0;

  return (
    <View
      style={[
        { borderRadius: theme.radius.pill },
        // The glow lives outside the clipped surface: a shadow on the glass
        // itself would be cut off by its own `overflow: hidden`.
        Platform.OS === 'web'
          ? ({
              boxShadow: `0 0 26px ${theme.colors.neonGlow}, 0 0 3px ${theme.colors.neon}`,
            } as unknown as ViewStyle)
          : {
              shadowColor: theme.colors.neon,
              shadowOpacity: 0.55,
              shadowRadius: 24,
              shadowOffset: { width: 0, height: 0 },
            },
        style,
      ]}>
      <GlassSurface
        material="navigation"
        cornerRadius={theme.radius.pill}
        // Floating chrome: on Android it samples the shell's shared blur target.
        backdropBlur
        tintColor={theme.colors.neon}
        tintOpacity={0.35}
        style={{
          height: theme.layout.tabBarHeight,
          paddingHorizontal: theme.spacing.xs,
          justifyContent: 'center',
        }}>
        {/* Neon body: the tube itself, over the blurred backdrop and under every
            control, so the icons never sit on a grey tint. */}
        <View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, { backgroundColor: theme.colors.neonBody }]}
        />
        {/* Neon ring: the lit edge of the tube. */}
        <View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            {
              borderRadius: theme.radius.pill,
              borderWidth: 1.2,
              borderColor: theme.colors.neon,
              opacity: 0.85,
            },
          ]}
        />
        <View style={{ position: 'relative', height: itemHeight }}>
        {/* Selection lens: clear glass. It carries no tint and no outline of its
            own — the active icon and label are the only lavender in the bar. */}
        {activeFrame ? (
          <Animated.View
            testID="tab-lens"
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: indicatorWidth,
              height: itemHeight,
              borderRadius: theme.radius.pill,
              backgroundColor: 'transparent',
              overflow: 'hidden',
              transform: [
                { translateX: offset },
                {
                  scaleX: stretch.interpolate({
                    inputRange: [0, 1],
                    outputRange: [1, 1.05],
                  }),
                },
              ],
            }}>
            <LinearGradient
              colors={theme.isDark
                ? ['rgba(255,255,255,0.10)', 'rgba(255,255,255,0.01)', 'rgba(0,0,0,0.06)']
                : ['rgba(255,255,255,0.30)', 'rgba(255,255,255,0.03)', 'rgba(255,255,255,0.00)']}
              locations={[0, 0.55, 1]}
              start={{ x: 0.3, y: 0 }}
              end={{ x: 0.7, y: 1 }}
              style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
            />
            {/*
             * The selected slot, without a filled capsule: a short accent rule
             * under the tab. It is the only shape that survives when the lens
             * itself is clear, and it travels with the lens rather than
             * cross-fading, so selection still reads as one moving light.
             */}
            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                bottom: 6,
                left: '50%',
                marginLeft: -9,
                width: 18,
                height: 2,
                borderRadius: 1,
                backgroundColor: theme.colors.neon,
                opacity: 0.9,
                ...(Platform.OS === 'web'
                  ? ({ boxShadow: `0 0 8px ${theme.colors.neonGlow}` } as unknown as ViewStyle)
                  : null),
              }}
            />
          </Animated.View>
        ) : null}

        {/* Touch lens: contact light under the finger, separate from selection. */}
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
              backgroundColor: theme.isDark
                ? 'rgba(255,255,255,0.075)'
                : 'rgba(255,255,255,0.16)',
              opacity: press,
              transform: [
                {
                  scale: press.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] }),
                },
              ],
            }}
          />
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
                  if (previous && Math.abs(previous.x - x) < 0.5 && Math.abs(previous.width - width) < 0.5) {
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
                onPressOut={() => setPressedKey((current) => (current === item.key ? null : current))}
                tone="neon"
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
