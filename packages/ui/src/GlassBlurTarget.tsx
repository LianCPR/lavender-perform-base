import { BlurTargetView } from 'expo-blur';
import type { ReactNode } from 'react';
import { Platform, View, type StyleProp, type ViewStyle } from 'react-native';

import { glassBlurTarget } from './GlassBlurTarget.shared';

export { glassBlurTarget, type GlassBlurTargetRef } from './GlassBlurTarget.shared';

/**
 * The app content that floating chrome sits over.
 *
 * On Android this is a real `BlurTargetView`: a `BlurView` can only blur a
 * target view, never a sibling or an ancestor, so the tab bar and mini player
 * sample this node. Every other platform renders a plain view, because there
 * `BlurView` reads the backdrop itself.
 *
 * Two rules come from the native API:
 * - the surfaces that sample the target must be rendered *outside* it (a
 *   descendant would be captured into its own backdrop);
 * - the target needs an opaque base. Its content is mostly transparent over the
 *   shell background, and transparent pixels would come back as a transparent
 *   blur instead of a blurred page.
 */
export function GlassBlurContent({
  children,
  style,
  background,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Base painted under the target's content, so no pixel is transparent. */
  background?: string;
}) {
  if (Platform.OS !== 'android') {
    return <View style={style}>{children}</View>;
  }

  return (
    <BlurTargetView ref={glassBlurTarget} style={[style, background ? { backgroundColor: background } : null]}>
      {children}
    </BlurTargetView>
  );
}
