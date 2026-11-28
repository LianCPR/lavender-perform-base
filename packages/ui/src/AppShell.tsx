import { darkArtwork, useReducedMotion, useTheme } from '@lavender/design-system';
import { useLibrary } from '@lavender/music-library';
import { usePlayer } from '@lavender/music-player';
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider as NavigationThemeProvider,
  usePathname,
  useRouter,
} from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { Animated, Platform, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BrandMark } from './BrandMark';
import { IconButton } from './buttons/IconButton';
import { GlassBlurContent } from './GlassBlurTarget';
import { GlassMiniPlayer } from './GlassMiniPlayer';
import { GlassNavigation, NavigationFooterLink } from './GlassNavigation';
import { GlassTabBar } from './GlassTabBar';
import { useBreakpoint } from './hooks/useBreakpoint';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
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
  // Floating chrome lines up with the content column instead of sitting a few
  // pixels inside it: the mini player and tab bar share the screen's gutter.
  const chromeGutter = theme.layout.gutter[breakpoint];
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const pathname = usePathname();
  const player = usePlayer();
  const library = useLibrary();
  const reducedMotion = useReducedMotion();
  const chromeScrollCollapsed = useChromeCollapsed();
  // Desktop: one global listener for transport, favorite, mute and search.
  useKeyboardShortcuts();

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
              collapsed={false}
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
        // The floating glass samples the same palette as the cover in the
        // dark-only product.
        tintColor={minimalDesktop ? undefined : darkArtwork[track.palette][1]}
        tintSecondary={minimalDesktop ? undefined : darkArtwork[track.palette][0]}
      />
    ) : null;

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      {/* The canvas is plain white or neutral charcoal: no ambient wash, so
          artwork is the only colour on the page and glass is the only light. */}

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
                  <NavigationFooterLink
                    label="Profile"
                    icon="person-circle-outline"
                    collapsed={collapsed}
                    onPress={() => router.navigate('/profile')}
                  />
                  <NavigationFooterLink
                    label="Settings"
                    icon="settings-outline"
                    collapsed={collapsed}
                    onPress={() => router.navigate('/settings')}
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
                  icon="search-outline"
                  label="Search"
                  size="md"
                  onPress={() => router.navigate('/search')}
                />
                <IconButton
                  icon="settings-outline"
                  label="Settings"
                  size="md"
                  onPress={() => router.navigate('/settings')}
                />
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
                opacity={collapse.interpolate({ inputRange: [0, 1], outputRange: [1, 0.8] })}
                height={
                  chromeBottom +
                  theme.layout.tabBarHeight +
                  theme.layout.miniPlayerHeight +
                  theme.spacing.lg
                }
                style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}
              />
              {miniPlayer ? (
                <View
                  pointerEvents="box-none"
                  style={{
                    position: 'absolute',
                    left: chromeGutter,
                    right: chromeGutter,
                    bottom: chromeBottom + theme.layout.tabBarHeight + theme.spacing.sm,
                  }}>
                  {miniPlayer}
                </View>
              ) : null}
              {/* Now Playing is a full-screen listening view on phones: its
                  transport row needs the space the floating tab bar would
                  cover, and the screen provides its own way back. */}
              {!isNowPlaying ? (
                <Animated.View
                  pointerEvents="box-none"
                  style={{
                    position: 'absolute',
                    left: chromeGutter,
                    right: chromeGutter,
                    bottom: chromeBottom,
                    // Scrolling down shrinks the bar instead of removing it:
                    // navigation stays reachable, the way Instagram keeps its
                    // bottom tabs. Only the scale animates, around its bottom
                    // edge so the bar never drifts away from the safe area.
                    transform: [
                      {
                        scale: collapse.interpolate({
                          inputRange: [0, 1],
                          outputRange: [1, 0.9],
                        }),
                      },
                    ],
                    ...(Platform.OS === 'web'
                      ? ({ transformOrigin: 'center bottom' } as unknown as ViewStyle)
                      : null),
                  }}>
                  <GlassTabBar
                    items={navItems}
                    activeKey={activeKey}
                    onSelect={handleSelect}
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
