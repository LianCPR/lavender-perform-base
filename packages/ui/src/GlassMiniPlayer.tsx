import { elevationStyle, iconSize, useReducedMotion, useTheme } from '@lavender/design-system';
import type { ArtworkPalette } from '@lavender/shared';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { Animated, Easing, Platform, View, type StyleProp, type ViewStyle } from 'react-native';

import type { TransitionRect } from './motion/NowPlayingTransition';

import { Artwork } from './Artwork';
import { chromeAppearance } from './chromeAppearance';
import { IconButton } from './buttons/IconButton';
import { GlassSurface } from './GlassSurface';
import { Icon } from './Icon';
import { Interactive } from './interaction/Interactive';
import { PlaybackProgress } from './PlaybackProgress';
import { Text } from './Text';

export type MiniPlayerAppearance = 'glass' | 'minimal';

export interface GlassMiniPlayerProps {
  title: string;
  artist: string;
  palette: ArtworkPalette;
  isPlaying: boolean;
  /** 0–1 playback position. */
  progress: number;
  isFavorite?: boolean;
  onPress?: () => void;
  onTogglePlay?: () => void;
  onNext?: () => void;
  onToggleFavorite?: () => void;
  onSeek?: (fraction: number) => void;
  /** Playback or missing-file error shown instead of the artist line. */
  error?: string | null;
  isBuffering?: boolean;
  /** Hides favorite/skip controls on narrow surfaces. */
  compact?: boolean;
  /**
   * Minimised chrome state: the seek line collapses and the surface only keeps
   * artwork, track identity and transport. Restored when the chrome expands.
   */
  collapsed?: boolean;
  /**
   * `glass` is the floating Liquid Glass player used on mobile/tablet;
   * `minimal` is the solid desktop player.
   */
  appearance?: MiniPlayerAppearance;
  /** Ambient artwork tint for the glass variant. */
  tintColor?: string;
  /** Second artwork color for the opposite edge of the glass. */
  tintSecondary?: string;
  /** Provider or imported cover; keeps the player and Now Playing identical. */
  uri?: string;
  /** Reports the artwork's window rect so it can expand into Now Playing. */
  onArtworkRect?: (rect: TransitionRect) => void;
  style?: StyleProp<ViewStyle>;
}

/**
 * Floating player surface. Presentational only: all state arrives through props
 * from `@lavender/music-player`, which owns the audio engine.
 *
 * The glass variant is a separate clear capsule above the tab bar. It uses the
 * same optical material family as the bar, but no neon body: the cover's colours
 * are sampled into the glass instead, so the surface answers whatever artwork
 * is behind it.
 */
export function GlassMiniPlayer({
  title,
  artist,
  palette,
  isPlaying,
  progress,
  isFavorite = false,
  onPress,
  onTogglePlay,
  onNext,
  onToggleFavorite,
  onSeek,
  error,
  isBuffering = false,
  compact = false,
  collapsed = false,
  appearance = 'glass',
  tintColor,
  tintSecondary,
  uri,
  onArtworkRect,
  style,
}: GlassMiniPlayerProps) {
  const theme = useTheme();
  const reducedMotion = useReducedMotion();
  const glass = appearance !== 'minimal';
  // Pressing the player flexes the whole material, not just the row: the glass
  // and the artwork tint answer together.
  const [surfacePressed, setSurfacePressed] = useState(false);
  // A new track swaps the cover with a short settle instead of a hard cut, and
  // never moves the text: both lines are single-line with fixed geometry.
  const artworkSwap = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (reducedMotion) {
      artworkSwap.setValue(1);
      return;
    }
    artworkSwap.setValue(0.4);
    const animation = Animated.timing(artworkSwap, {
      toValue: 1,
      duration: theme.motion.release,
      easing: Easing.bezier(...theme.motion.easingBezier.standard),
      useNativeDriver: Platform.OS !== 'web',
    });
    animation.start();
    return () => animation.stop();
  }, [artworkSwap, palette, reducedMotion, theme.motion, title, uri]);
  // The seek line is the only secondary row the compact phone layout still
  // shows, so it is what collapses when the tab bar minimises. Height is
  // animated instead of removed, so the transport row never jumps.
  const collapseProgress = useRef(new Animated.Value(collapsed ? 1 : 0)).current;
  useEffect(() => {
    if (reducedMotion) {
      collapseProgress.setValue(collapsed ? 1 : 0);
      return;
    }
    const animation = Animated.timing(collapseProgress, {
      toValue: collapsed ? 1 : 0,
      duration: theme.motion.slow,
      easing: Easing.bezier(...theme.motion.easingBezier.standard),
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [collapseProgress, collapsed, reducedMotion, theme.motion]);
  const artworkRef = useRef<ComponentRef<typeof View> | null>(null);
  const measureArtwork = useCallback(() => {
    artworkRef.current?.measureInWindow((x: number, y: number, width: number, height: number) => {
      if (width > 0 && height > 0) onArtworkRect?.({ x, y, width, height });
    });
  }, [onArtworkRect]);
  const trackIdentity = (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.md,
        flex: 1,
      }}>
      <Animated.View
        ref={artworkRef}
        onLayout={measureArtwork}
        style={{
          opacity: artworkSwap,
          transform: [
            { scale: artworkSwap.interpolate({ inputRange: [0, 1], outputRange: [1.04, 1] }) },
          ],
        }}>
        <Artwork palette={palette} uri={uri} size={42} cornerRadius={9} />
      </Animated.View>
      <View style={{ flex: 1, minWidth: 0, gap: 1 }}>
        <Text
          variant="headline"
          numberOfLines={1}
          style={
            glass
              ? { color: chromeAppearance.text, fontSize: 18, lineHeight: 22, fontWeight: '700' }
              : undefined
          }>
          {title}
        </Text>
        <Text
          variant="secondary"
          tone="secondary"
          numberOfLines={1}
          style={
            error
              ? { color: glass ? chromeAppearance.danger : theme.colors.danger }
              : glass
                ? { color: chromeAppearance.secondaryText }
                : undefined
          }>
          {error ?? artist}
        </Text>
      </View>
    </View>
  );

  const content = (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
        {onPress ? (
          <Interactive
            onPress={onPress}
            onPressIn={() => setSurfacePressed(true)}
            onPressOut={() => setSurfacePressed(false)}
            pressedScale={0.99}
            accessibilityLabel={`Now playing ${title} by ${artist}`}
            focusRadius={theme.radius.sm}
            style={{ flex: 1, borderRadius: theme.radius.sm }}>
            {({ hovered }) => (
              <View style={{ opacity: hovered ? 0.9 : 1 }}>{trackIdentity}</View>
            )}
          </Interactive>
        ) : (
          <View style={{ flex: 1 }}>{trackIdentity}</View>
        )}

        {onToggleFavorite && !compact ? (
          <IconButton
            icon={isFavorite ? 'heart' : 'heart-outline'}
            label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            selected={isFavorite}
            size="md"
            foreground={
              glass
                ? isFavorite
                  ? chromeAppearance.accent
                  : chromeAppearance.idleText
                : undefined
            }
            selectedBackground={glass ? chromeAppearance.selectedBackground : undefined}
            onPress={onToggleFavorite}
          />
        ) : null}

        <Interactive
          onPress={onTogglePlay}
          accessibilityLabel={isPlaying ? 'Pause' : 'Play'}
          focusRadius={theme.radius.pill}
          pressedScale={0.94}>
          {({ hovered }) => (
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: theme.radius.pill,
                borderWidth: 1,
                borderColor: glass
                  ? chromeAppearance.stroke
                  : theme.isDark
                    ? 'rgba(255,255,255,0.20)'
                    : 'rgba(255,255,255,0.72)',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                opacity: hovered ? 0.94 : 1,
              }}>
              {/* The transport control is a small piece of the same glass:
                  a white ramp and a thin rim, not a coloured capsule. */}
              <LinearGradient
                pointerEvents="none"
                colors={
                  glass || !theme.isDark
                    ? ['rgba(255,255,255,0.30)', 'rgba(255,255,255,0.05)', 'rgba(120,80,140,0.05)']
                    : ['rgba(255,255,255,0.18)', 'rgba(255,255,255,0.03)', 'rgba(0,0,0,0.12)']
                }
                locations={[0, 0.55, 1]}
                start={{ x: 0.28, y: 0 }}
                end={{ x: 0.72, y: 1 }}
                style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
              />
              <Icon
                name={isPlaying ? 'pause' : 'play'}
                size={iconSize.md + 4}
                color={glass ? chromeAppearance.accent : theme.colors.accent}
                style={isPlaying ? undefined : { marginLeft: 2 }}
              />
            </View>
          )}
        </Interactive>

        {/* Skip stays next to Play on phones, like the reference player. Only
            the favorite control is hidden in the compact layout. */}
        {onNext ? (
          <IconButton
            icon="play-skip-forward"
            label="Next track"
            size="md"
            foreground={glass ? chromeAppearance.text : undefined}
            onPress={onNext}
          />
        ) : null}
      </View>

      <Animated.View
        pointerEvents={collapsed ? 'none' : 'auto'}
        style={{
          maxHeight: collapseProgress.interpolate({ inputRange: [0, 1], outputRange: [26, 0] }),
          opacity: collapseProgress,
          overflow: 'hidden',
        }}>
        <PlaybackProgress
          value={progress}
          onSeek={onSeek}
          trackColor={glass ? chromeAppearance.progressTrack : undefined}
          fillColors={glass ? chromeAppearance.progressFill : undefined}
          style={{ marginTop: theme.spacing.sm }}
        />
      </Animated.View>
      {isBuffering ? (
        <Text
          variant="micro"
          tone="tertiary"
          style={[
            { marginTop: 2 },
            glass ? { color: chromeAppearance.secondaryText } : null,
          ]}>
          Buffering…
        </Text>
      ) : null}
    </>
  );

  const padding = { paddingTop: 9, paddingHorizontal: 10, paddingBottom: 8 };

  if (appearance === 'minimal') {
    return (
      <View
        style={[
          padding,
          {
            backgroundColor: theme.colors.surface,
            borderRadius: theme.radius.card,
            borderWidth: theme.border.hairline,
            borderColor: theme.colors.border,
          },
          elevationStyle(theme.elevation.medium),
          style,
        ]}>
        {content}
      </View>
    );
  }

  return (
    <GlassSurface
      material="player"
      cornerRadius={theme.radius.lg}
      materialize
      tintColor={tintColor}
      tintSecondary={tintSecondary}
      // The cover stains the glass at its edges; the body stays clear.
      tintOpacity={0.38}
      // Floating chrome: on Android it samples the shell's shared blur target.
      backdropBlur
      pressed={surfacePressed}
      style={[padding, style]}>
      {content}
    </GlassSurface>
  );
}
