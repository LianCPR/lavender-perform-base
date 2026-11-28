import { useTheme } from '@lavender/design-system';
import { useLibrary } from '@lavender/music-library';
import { usePlayer } from '@lavender/music-player';
import { isAbortError, listReadyProviders, type MusicProvider } from '@lavender/music-providers';
import type { Track } from '@lavender/shared';
import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';

import { Skeleton } from '../feedback/Skeleton';
import { TrackRow } from '../music/TrackRow';
import { SectionHeader } from '../SectionHeader';
import { Text } from '../Text';

/**
 * Editorial fallback queries.
 *
 * Until per-listener recommendations exist, Home asks each open catalog for a
 * small, good-sounding set instead of showing catalog demo recordings that have
 * no audio. Audius answers from its trending endpoint; the Internet Archive is
 * queried because it exposes no home feed.
 */
const SUGGESTION_QUERY: Record<string, string> = {
  'internet-archive': 'piano',
};

/** A handful of playable picks, not another infinite list. */
const TRACKS_PER_PROVIDER = 3;

interface LoadedSuggestions {
  providerId: string;
  providerName: string;
  tracks: Track[];
}

async function loadProviderSuggestions(
  provider: MusicProvider,
  signal: AbortSignal,
): Promise<LoadedSuggestions> {
  if (provider.id === 'audius' && provider.getHome) {
    const sections = await provider.getHome({ signal });
    const tracks = sections.flatMap((section) => section.tracks).filter(isGoodPick).slice(0, TRACKS_PER_PROVIDER);
    return { providerId: provider.id, providerName: provider.name, tracks };
  }
  if (!provider.searchTracks) {
    return { providerId: provider.id, providerName: provider.name, tracks: [] };
  }
  const tracks = await provider.searchTracks({
    query: SUGGESTION_QUERY[provider.id] ?? 'ambient',
    limit: TRACKS_PER_PROVIDER * 3,
    offset: 0,
    signal,
  });
  return {
    providerId: provider.id,
    providerName: provider.name,
    tracks: tracks.filter(isGoodPick).slice(0, TRACKS_PER_PROVIDER),
  };
}

/**
 * Keep a suggestion list listenable: a song, not a three-hour radio capture and
 * not an archive item whose title is a paragraph.
 */
function isGoodPick(track: Track): boolean {
  const duration = track.durationSec ?? 0;
  if (duration < 25 || duration > 900) return false;
  if (track.title.trim().length === 0 || track.title.length > 70) return false;
  return true;
}

/**
 * Home's playable opening list.
 *
 * Every row here comes from a provider that can actually stream it, so tapping
 * a track plays audio instead of reporting a missing file. Providers that fail
 * simply drop out; one unavailable catalog never blanks the list.
 */
export function ProviderSuggestions() {
  const theme = useTheme();
  const library = useLibrary();
  const player = usePlayer();
  const providers = useMemo(
    () => listReadyProviders().filter((provider) => provider.capabilities.playback === 'stream'),
    [],
  );
  const [sources, setSources] = useState<LoadedSuggestions[]>([]);
  const [loading, setLoading] = useState(providers.length > 0);

  useEffect(() => {
    if (providers.length === 0) return;
    const controller = new AbortController();
    setLoading(true);
    void Promise.allSettled(
      providers.map((provider) => loadProviderSuggestions(provider, controller.signal)),
    ).then((outcomes) => {
      if (controller.signal.aborted) return;
      const loaded: LoadedSuggestions[] = [];
      for (const outcome of outcomes) {
        if (outcome.status === 'fulfilled' && outcome.value.tracks.length > 0) {
          loaded.push(outcome.value);
        } else if (outcome.status === 'rejected' && !isAbortError(outcome.reason)) {
          // A provider that cannot answer is omitted, not surfaced as an error.
        }
      }
      setSources(loaded);
      setLoading(false);
    });
    return () => controller.abort();
  }, [providers]);

  const tracks = useMemo(() => sources.flatMap((source) => source.tracks), [sources]);
  const sourceLabel = sources.map((source) => source.providerName).join(' and ');

  if (providers.length === 0) return null;

  if (loading && tracks.length === 0) {
    return (
      <View style={{ gap: theme.spacing.md }}>
        <SectionHeader title="Suggested for you" subtitle="Loading playable picks…" />
        <View>
          {[0, 1, 2, 3].map((index) => (
            <View
              key={index}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: theme.spacing.md,
                paddingVertical: theme.spacing.sm,
              }}>
              <Skeleton width={44} height={44} cornerRadius={theme.radius.sm} />
              <View style={{ flex: 1, gap: 6 }}>
                <Skeleton width="58%" height={14} />
                <Skeleton width="34%" height={12} />
              </View>
            </View>
          ))}
        </View>
      </View>
    );
  }

  if (tracks.length === 0) return null;

  return (
    <View style={{ gap: theme.spacing.md }}>
      <SectionHeader
        title="Suggested for you"
        subtitle={`Ready to play from ${sourceLabel}`}
        actionLabel="Play all"
        onActionPress={() => {
          const first = tracks[0];
          if (!first) return;
          library.cacheOnlineTracks(tracks);
          player.play(first, tracks);
        }}
      />
      <View>
        {tracks.map((track, index) => (
          <TrackRow
            key={track.id}
            track={track}
            index={index + 1}
            divider={index > 0}
            isCurrent={player.currentTrack?.id === track.id}
            isPlaying={player.isPlaying && player.currentTrack?.id === track.id}
            isFavorite={library.isFavorite(track.id)}
            isSaved={library.isSavedOnlineTrack(track.id)}
            onPress={() => {
              library.cacheOnlineTracks(tracks);
              library.recordPlayed(track.id);
              player.play(track, tracks);
            }}
            onToggleFavorite={() => library.toggleFavorite(track.id)}
            onToggleSave={() => library.toggleOnlineTrackSaved(track)}
          />
        ))}
      </View>
      <Text variant="caption" tone="tertiary">
        Streams are served by {sourceLabel}. Availability and licensing are controlled there, not by
        Lavender.
      </Text>
    </View>
  );
}
