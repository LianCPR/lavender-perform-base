import { useReducedMotion, useTheme } from '@lavender/design-system';
import { useLibrary } from '@lavender/music-library';
import { usePlayer } from '@lavender/music-player';
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider as NavigationThemeProvider,
  usePathname,
  useRouter,
} from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { Animated, Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BrandMark } from './BrandMark';
import { IconButton } from './buttons/IconButton';
import { GlassBlurContent } from './GlassBlurTarget';
import { GlassMiniPlayer } from './GlassMiniPlayer';
import { GlassNavigation, NavigationFooterLink } from './GlassNavigation';
import { GlassTabBar } from './GlassTabBar';
import { useBreakpoint } from './hooks/useBreakpoint';
import { resetChromeScroll, useChromeCollapsed } from './motion/ChromeScroll';
import {
  beginNowPlayingExpansion,
  isNowPlayingTransitioning,
  NowPlayingArtworkTransition,
  registerMiniArtworkRect,
  setNowPlayingCollapsedHandler,
  setNowPlayingMotionReduced,
} from './motion/NowPlayingTransition';
import { activeNavKey, APP_NAV_ITEMS, type NavItem } from './navigation';
import { ScrollEdge } from './ScrollEdge';
import { Text } from './Text';
import { ThemeControl } from './ThemeControl';
import { withAlpha } from './utils/color';

const styles = StyleSheet.create({
  backdrop: {
    overflow: 'hidden',
  },
  glow: {
    position: 'absolute',
  },
});

export interface AppShellProps {
  children: ReactNode;
  navItems?: NavItem[];
}

/**
 * The shared frame for both apps.
 *
 * - compact: mobile header, floating tab bar, mini player stacked above it
 * - medium: icon rail, no header, floating mini player
 * - expanded/wide: flush minimal sidebar with a solid player docked bottom-right
 *
 * The route content itself is provided by the app (Expo Router `<Stack />`), so
 * the same shell serves the iOS app and the responsive web app.
 *
 * The route content is also the Android blur target (`GlassBlurContent`), which
 * is why floating chrome is rendered outside it: a surface inside its own target
 * would blur itself. Chrome opts in through `GlassSurface`'s `backdropBlur`.
 */
export function AppShell({ children, navItems = APP_NAV_ITEMS }: AppShellProps) {
  const theme = useTheme();
  const breakpoint = useBreakpoint();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const pathname = usePathname();
  const player = usePlayer();
  const library = useLibrary();
  const reducedMotion = useReducedMotion();
  const chromeScrollCollapsed = useChromeCollapsed();

  // Motion preference is read once here and published to the transition store,
  // which is a plain module: it cannot call hooks itself.
  useEffect(() => {
    setNowPlayingMotionReduced(reducedMotion);
  }, [reducedMotion]);

  // A collapse ends with a navigation the transition does not own.
  useEffect(() => {
    setNowPlayingCollapsedHandler(() => router.navigate('/'));
    return () => setNowPlayingCollapsedHandler(null);
  }, [router]);

  const activeKey = activeNavKey(pathname ?? '/');
  const isNowPlaying = pathname === '/now-playing';
  const showSidebar = breakpoint !== 'compact';
  const collapsed = breakpoint === 'medium';
  // Desktop is the calm, minimal experience. Tablet keeps the floating glass
  // rail and phone keeps the full Liquid Glass chrome.
  const minimalDesktop = breakpoint === 'expanded' || breakpoint === 'wide';
  // Browsers report no safe-area inset, so the compact header would otherwise sit
  // flush against the viewport edge (and clash with environment overlays there).
  const headerTopInset = insets.top > 0 ? insets.top : theme.spacing.xxl;
  // Floating chrome shares one baseline inset so the tab bar and the mini
  // player above it keep a deliberate 8px gap on phones and inside safe areas.
  const chromeBottom = insets.bottom + theme.spacing.md;
  // Floating chrome minimises while the reader scrolls down and returns on the
  // way back up. Only the phone layout has chrome over scrolling content, and
  // Now Playing owns the whole screen, so neither state applies there.
  const chromeCollapsed =
    chromeScrollCollapsed && breakpoint === 'compact' && !isNowPlaying;
  const collapse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reducedMotion) {
      collapse.setValue(chromeCollapsed ? 1 : 0);
      return;
    }
    const animation = Animated.spring(collapse, {
      toValue: chromeCollapsed ? 1 : 0,
      overshootClamping: true,
      useNativeDriver: Platform.OS !== 'web',
      ...(chromeCollapsed ? theme.motion.spring.settle : theme.motion.spring.press),
    });
    animation.start();
    return () => animation.stop();
  }, [chromeCollapsed, collapse, reducedMotion, theme.motion.spring]);

  // A route change or a breakpoint change always starts expanded: a screen must
  // never open with its navigation already hidden by the previous screen.
  useEffect(() => {
    resetChromeScroll();
  }, [breakpoint, pathname]);

  const handleSelect = useCallback(
    (item: NavItem) => {
      if (item.key === activeKey) return;
      router.navigate(item.href);
    },
    [activeKey, router],
  );

  const track = player.currentTrack;
  const progress = player.durationSec > 0 ? player.positionSec / player.durationSec : 0;

  // Every surface (Home, Now Playing, Browse, Search, Library) drives the same
  // player, so this single effect keeps the persisted "recently played" list in
  // sync without each screen recording plays separately.
  const recordPlayed = library.recordPlayed;
  useEffect(() => {
    if (track) recordPlayed(track.id);
  }, [recordPlayed, track]);

  // React Navigation paints its own opaque background behind every screen.
  // Make it transparent so the app shell's surface shows through.
  const navigationTheme = useMemo(() => {
    const base = theme.isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      dark: theme.isDark,
      colors: {
        ...base.colors,
        background: 'transparent',
        card: 'transparent',
        border: 'transparent',
        primary: theme.colors.accent,
        text: theme.colors.text,
      },
    };
  }, [theme]);

  // The full Now Playing view owns playback controls; a second floating player
  // there would cover its transport row, so it is suppressed on that route.
  const miniPlayer = track && !isNowPlaying ? (
                  <GlassMiniPlayer
              collapsed={chromeCollapsed}
              title={track.title}
        artist={track.artistName}
        palette={track.palette}
        isPlaying={player.isPlaying}
        progress={progress}
        isFavorite={library.isFavorite(track.id)}
        uri={track.artworkUri}
        onArtworkRect={registerMiniArtworkRect}
        onPress={() => {
          // Rapid repeat taps must not stack two Now Playing screens.
          if (!track || isNowPlayingTransitioning()) return;
          // The overlay artwork covers the navigation: the player's cover is
          // measured first, so the destination can land exactly on it.
          beginNowPlayingExpansion({
            palette: track.palette,
            uri: track.artworkUri,
            trackId: track.id,
          });
          router.push('/now-playing');
        }}
        onTogglePlay={player.togglePlayback}
        onNext={player.next}
        onToggleFavorite={() => library.toggleFavorite(track.id)}
        error={player.error}
        isBuffering={player.isBuffering}
        compact={breakpoint === 'compact'}
        appearance={minimalDesktop ? 'minimal' : 'glass'}
        tintColor={minimalDesktop ? undefined : theme.artwork[track.palette][1]}
        tintSecondary={minimalDesktop ? undefined : theme.artwork[track.palette][0]}
      />
    ) : null;

  const glowStrong = theme.isDark ? 0.09 : 0.08;
  const glowSoft = theme.isDark ? 0.05 : 0.05;

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      {/* Ambient light: edge-free accent washes give the neutral canvas depth. */}
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.backdrop]}>
        <LinearGradient
          colors={[
            withAlpha(theme.colors.accentSoft, glowStrong),
            withAlpha(theme.colors.accentSoft, glowStrong * 0.4),
            withAlpha(theme.colors.accentSoft, 0),
          ]}
          locations={[0, 0.45, 1]}
          start={{ x: 0.55, y: 0 }}
          end={{ x: 0.45, y: 1 }}
          style={[styles.glow, { left: 0, right: 0, top: 0, height: '46%' }]}
        />
        <LinearGradient
          colors={[
            withAlpha(theme.colors.accent, 0),
            withAlpha(theme.colors.accent, glowSoft * 0.7),
            withAlpha(theme.colors.accent, glowSoft),
          ]}
          locations={[0, 0.6, 1]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={[styles.glow, { left: 0, right: 0, bottom: 0, height: '38%' }]}
        />
      </View>

      <View style={{ flex: 1, flexDirection: showSidebar ? 'row' : 'column' }}>
        {showSidebar ? (
          <View
            style={{
              paddingTop: minimalDesktop ? 0 : insets.top + theme.spacing.md,
              paddingBottom: minimalDesktop ? 0 : insets.bottom + theme.spacing.md,
              paddingLeft: minimalDesktop ? 0 : theme.spacing.md,
            }}>
            <GlassNavigation
              items={navItems}
              activeKey={activeKey}
              collapsed={collapsed}
              appearance={minimalDesktop ? 'minimal' : 'glass'}
              onSelect={handleSelect}
              onLogoPress={() => router.navigate('/')}
              footer={
                <View style={{ gap: theme.spacing.sm }}>
                  <ThemeControl variant={collapsed ? 'icon' : 'segmented'} />
                  <NavigationFooterLink
                    label="Account"
                    icon="person-circle-outline"
                    collapsed={collapsed}
                    onPress={() => router.navigate('/account')}
                  />
                  <NavigationFooterLink
                    collapsed={collapsed}
                    onPress={() => router.navigate('/design')}
                  />
                </View>
              }
              style={{
                flex: 1,
                width: collapsed ? theme.layout.sidebarRailWidth : theme.layout.sidebarWidth,
              }}
            />
          </View>
        ) : null}

        <View style={{ flex: 1 }}>
          {!showSidebar ? (
            <View
              style={{
                paddingTop: headerTopInset,
                height: headerTopInset + 56,
                paddingLeft: insets.left + theme.spacing.lg,
                paddingRight: insets.right + theme.spacing.lg,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: theme.spacing.md,
              }}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: theme.spacing.sm,
                  flexShrink: 1,
                  minWidth: 0,
                }}>
                <BrandMark size={26} />
                <Text variant="subheading" numberOfLines={1}>
                  Lavender
                </Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs }}>
                <IconButton
                  icon="person-circle-outline"
                  label="Account"
                  size="md"
                  onPress={() => router.navigate('/account')}
                />
                <IconButton
                  icon="color-palette-outline"
                  label="Design system"
                  size="md"
                  onPress={() => router.navigate('/design')}
                />
                <ThemeControl variant="icon" />
              </View>
            </View>
          ) : null}

          {/*
            The route content is the Android blur target. Everything that floats
            above it (mini player, tab bar, artwork overlay) is rendered outside
            this subtree, because a surface inside its own target would blur
            itself instead of the page.
          */}
          <GlassBlurContent style={{ flex: 1 }} background={theme.colors.background}>
            <NavigationThemeProvider value={navigationTheme}>{children}</NavigationThemeProvider>
          </GlassBlurContent>

          {showSidebar ? (
            <View
              pointerEvents="box-none"
              style={{
                position: 'absolute',
                right: theme.spacing.xl,
                bottom: insets.bottom + theme.spacing.lg,
                width: collapsed ? 320 : 380,
              }}>
              {miniPlayer}
            </View>
          ) : (
            <>
              {/* Content dissolves into the chrome instead of being cut by it.
                  Only painted where floating chrome exists: never on desktop. */}
              <ScrollEdge
                opacity={collapse.interpolate({ inputRange: [0, 1], outputRange: [1, 0.55] })}
                height={
                  chromeBottom +
                  theme.layout.tabBarHeight +
                  theme.layout.miniPlayerHeight +
                  theme.spacing.lg
                }
                style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}
              />
              {miniPlayer ? (
                <Animated.View
                  pointerEvents="box-none"
                  style={{
                    position: 'absolute',
                    left: theme.spacing.md,
                    right: theme.spacing.md,
                    bottom: chromeBottom + theme.layout.tabBarHeight + theme.spacing.sm,
                    // When the bar leaves, the player docks into its place rather
                    // than floating over a gap: transport stays reachable at the
                    // edge of the screen while the reader scrolls.
                    transform: [
                      {
                        translateY: collapse.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0, theme.layout.tabBarHeight + theme.spacing.sm],
                        }),
                      },
                    ],
                  }}>
                  {miniPlayer}
                </Animated.View>
              ) : null}
              {/* Now Playing is a full-screen listening view on phones: its
                  transport row needs the space the floating tab bar would
                  cover, and the screen provides its own way back. */}
              {!isNowPlaying ? (
                <Animated.View
                  pointerEvents={chromeCollapsed ? 'none' : 'box-none'}
                  aria-hidden={chromeCollapsed}
                  accessibilityElementsHidden={chromeCollapsed}
                  importantForAccessibility={
                    chromeCollapsed ? 'no-hide-descendants' : 'auto'
                  }
                  style={{
                    position: 'absolute',
                    left: theme.spacing.md,
                    right: theme.spacing.md,
                    bottom: chromeBottom,
                    opacity: collapse.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
                    transform: [
                      {
                        translateY: collapse.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0, theme.layout.tabBarHeight + chromeBottom + theme.spacing.xl],
                        }),
                      },
                    ],
                  }}>
                  <GlassTabBar
                    items={navItems}
                    activeKey={activeKey}
                    onSelect={handleSelect}
                    // The bar shares the mini player's ambient light, at a
                    // fraction of its strength: the chrome reads as one material.
                    tintColor={track ? theme.artwork[track.palette][1] : undefined}
                    tintSecondary={track ? theme.artwork[track.palette][0] : undefined}
                  />
                </Animated.View>
              ) : null}
            </>
          )}
        </View>
      </View>
      <NowPlayingArtworkTransition />
    </View>
  );
}
