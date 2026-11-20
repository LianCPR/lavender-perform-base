import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

export { glassBlurTarget, type GlassBlurTargetRef } from './GlassBlurTarget.shared';

/**
 * Web counterpart of the native blur target.
 *
 * The browser samples the real backdrop through `backdrop-filter`, so there is
 * nothing to mount and nothing to point at: this is a plain layout view, and
 * `background` is ignored. The props match `GlassBlurTarget.tsx` exactly.
 */
export function GlassBlurContent({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  background?: string;
}) {
  return <View style={style}>{children}</View>;
}
