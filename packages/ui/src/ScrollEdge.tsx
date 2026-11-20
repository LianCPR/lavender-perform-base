import { useTheme } from '@lavender/design-system';
import { LinearGradient } from 'expo-linear-gradient';
import { Animated, type StyleProp, type ViewStyle } from 'react-native';

import { withAlpha } from './utils/color';

export interface ScrollEdgeProps {
  /** Usually interpolated from the chrome collapse state. */
  opacity: Animated.AnimatedInterpolation<number>;
  /** Height in px, from the top of the floating chrome down to the screen edge. */
  height: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * The soft edge where scrolling content passes under the floating chrome.
 *
 * This is a scrim, not a border: it reaches the page background only at the very
 * bottom, so rows dissolve into the chrome instead of being sliced by a line.
 * It is painted in the theme's own background colour, which is what makes it
 * adapt to light and dark content without a second token, and it is rendered
 * only where floating chrome actually exists (never on the minimal desktop).
 *
 * It is deliberately decorative: no pointer events, and it never sits inside the
 * Android blur target, so the bar still samples the content itself.
 */
export function ScrollEdge({ opacity, height, style }: ScrollEdgeProps) {
  const theme = useTheme();

  return (
    <Animated.View pointerEvents="none" style={[{ opacity }, style]}>
      <LinearGradient
        colors={[
          withAlpha(theme.colors.background, 0),
          withAlpha(theme.colors.background, 0.55),
          withAlpha(theme.colors.background, 0.94),
        ]}
        locations={[0, 0.55, 1]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={{ width: '100%', height }}
      />
    </Animated.View>
  );
}
