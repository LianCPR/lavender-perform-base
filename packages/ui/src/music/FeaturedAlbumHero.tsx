import { useTheme } from '@lavender/design-system';
import { pluralize, type Album } from '@lavender/shared';
import { View } from 'react-native';

import { Artwork } from '../Artwork';
import { PrimaryButton } from '../buttons/PrimaryButton';
import { SecondaryButton } from '../buttons/SecondaryButton';
import { useBreakpoint } from '../hooks/useBreakpoint';
import { Text } from '../Text';

export interface FeaturedAlbumHeroProps {
  album: Album;
  /** Small uppercase line above the title. */
  eyebrow?: string;
  description?: string;
  /** Optional genre label folded into the metadata line. */
  genreName?: string;
  onPlay: () => void;
  onShuffle?: () => void;
  onDetails?: () => void;
}

/**
 * The featured album spotlight.
 *
 * One cover, a short identity block and a single prominent Play action. The
 * cover is the colour; the surface stays neutral so the artwork is never
 * competing with a palette wash or a decorative panel. Phones stack the cover
 * above the copy, tablet and desktop place it beside the copy.
 */
export function FeaturedAlbumHero({
  album,
  eyebrow = 'FEATURED',
  description,
  genreName,
  onPlay,
  onShuffle,
  onDetails,
}: FeaturedAlbumHeroProps) {
  const theme = useTheme();
  const breakpoint = useBreakpoint();
  const isCompact = breakpoint === 'compact';
  const artworkSize = { compact: 0, medium: 200, expanded: 240, wide: 280 }[breakpoint];
  const metadata = [
    album.artistName,
    String(album.year),
    pluralize(album.trackCount, 'song'),
    genreName,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <View
      style={{
        borderRadius: theme.radius.lg,
        overflow: 'hidden',
        borderWidth: theme.border.hairline,
        borderColor: theme.colors.border,
        backgroundColor: theme.colors.surface,
        padding: isCompact ? theme.spacing.md : theme.spacing.xl,
      }}>
      <View
        style={{
          flexDirection: isCompact ? 'column' : 'row',
          alignItems: isCompact ? 'stretch' : 'center',
          gap: isCompact ? theme.spacing.lg : theme.spacing.xl,
        }}>
        <Artwork
          palette={album.palette}
          size={isCompact ? undefined : artworkSize}
          elevated
          cornerRadius={theme.radius.md}
          style={
            isCompact
              ? { width: '100%', aspectRatio: 1, borderRadius: theme.radius.md }
              : undefined
          }
        />

        <View style={{ flex: 1, gap: theme.spacing.xs, minWidth: 0 }}>
          <Text variant="label" tone="tertiary">
            {eyebrow}
          </Text>
          <Text variant={isCompact ? 'sectionHeading' : 'display'} numberOfLines={2}>
            {album.title}
          </Text>
          <Text variant="callout" tone="secondary" numberOfLines={2}>
            {metadata}
          </Text>
          {description ? (
            <Text variant="secondary" tone="secondary" numberOfLines={2}>
              {description}
            </Text>
          ) : null}

          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              gap: theme.spacing.sm,
              marginTop: theme.spacing.md,
            }}>
            <PrimaryButton
              label="Play"
              icon="play"
              size={isCompact ? 'md' : 'sm'}
              onPress={onPlay}
              style={isCompact ? { alignSelf: 'stretch', flex: 1 } : undefined}
            />
            {onShuffle ? (
              <SecondaryButton
                label="Shuffle"
                icon="shuffle"
                size={isCompact ? 'md' : 'sm'}
                onPress={onShuffle}
              />
            ) : null}
            {onDetails && !isCompact ? (
              <SecondaryButton
                label="Details"
                icon="information-circle-outline"
                size="sm"
                onPress={onDetails}
              />
            ) : null}
          </View>
        </View>
      </View>
    </View>
  );
}
