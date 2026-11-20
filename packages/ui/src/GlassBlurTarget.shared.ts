import type { ComponentRef } from 'react';
import type { View } from 'react-native';

/**
 * Handle to the view whose rendered content floating chrome blurs.
 *
 * Android cannot blur an arbitrary backdrop: `BlurView` needs a
 * `BlurTargetView` whose content is captured to a RenderNode. iOS and web blur
 * whatever is really behind the surface, so the handle is unused there.
 */
export type GlassBlurTargetRef = { current: ComponentRef<typeof View> | null };

/**
 * The shell's single blur target.
 *
 * A module-level ref, like the Now Playing transition store, because it is
 * mounted by `AppShell` and read by chrome that React would otherwise force us
 * to nest (and because Android modal windows sit outside that tree). There is
 * exactly one shell per app. `AppShell` must keep the target mounted before the
 * chrome in tree order: `BlurView` resolves the handle once, when it mounts.
 */
export const glassBlurTarget: GlassBlurTargetRef = { current: null };
