import { useAuth } from '@lavender/backend';
import { useSync } from '../SyncHost';
import { useTheme } from '@lavender/design-system';
import { useLibrary, type AudioQualityPreference, type LibrarySort, type LibraryView } from '@lavender/music-library';
import { usePlayer } from '@lavender/music-player';
import {
  clearProviderSearchCache,
  getProviderStatus,
  isOnlineMusicEnabled,
  isProviderReady,
  listProviders,
} from '@lavender/music-providers';
import { APP_NAME, describeAudioQuality, pluralize } from '@lavender/shared';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Linking, Platform, Pressable, Switch, View } from 'react-native';

import { Chip } from '../Chip';
import { Icon } from '../Icon';
import { KEYBOARD_SHORTCUTS } from '../hooks/useKeyboardShortcuts';
import { PrimaryButton } from '../buttons/PrimaryButton';
import { SecondaryButton } from '../buttons/SecondaryButton';
import { Screen } from '../Screen';
import { SectionHeader } from '../SectionHeader';
import { Surface } from '../Surface';
import { Text } from '../Text';

const QUALITY_OPTIONS: { value: AudioQualityPreference; label: string }[] = [
  { value: 'auto', label: 'Auto' },
  { value: 'high', label: 'High quality' },
  { value: 'data-saver', label: 'Data saver' },
];

const SORT_OPTIONS: { value: LibrarySort; label: string }[] = [
  { value: 'recent', label: 'Recent' },
  { value: 'title', label: 'Title' },
  { value: 'artist', label: 'Artist' },
];

const VIEW_OPTIONS: { value: LibraryView; label: string }[] = [
  { value: 'grid', label: 'Grid' },
  { value: 'list', label: 'List' },
];

/** Bytes held in this browser's local storage, or null where it is unavailable. */
function readLocalDataSize(): number | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    let bytes = 0;
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (!key) continue;
      bytes += key.length + (localStorage.getItem(key) ?? '').length;
    }
    return bytes;
  } catch {
    return null;
  }
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function StatusPill({ availability }: { availability: 'ready' | 'needs-credentials' | 'unavailable' }) {
  const theme = useTheme();
  const label =
    availability === 'ready'
      ? 'Ready'
      : availability === 'needs-credentials'
        ? 'Needs credentials'
        : 'Unavailable';
  const color =
    availability === 'ready'
      ? theme.colors.success
      : availability === 'needs-credentials'
        ? theme.colors.accentText
        : theme.colors.danger;
  return (
    <View
      style={{
        paddingHorizontal: theme.spacing.sm,
        paddingVertical: 3,
        borderRadius: theme.radius.pill,
        backgroundColor:
          availability === 'ready' ? 'rgba(126, 226, 184, 0.12)' : theme.colors.surfaceMuted,
        borderWidth: theme.border.hairline,
        borderColor: availability === 'ready' ? 'rgba(126, 226, 184, 0.35)' : theme.colors.border,
      }}>
      <Text variant="micro" style={{ color }}>
        {label}
      </Text>
    </View>
  );
}

/** Settings: account, playback quality, library defaults and honest provider status. */
export function SettingsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const auth = useAuth();
  const sync = useSync();
  const library = useLibrary();
  const player = usePlayer();
  const [confirmReset, setConfirmReset] = useState(false);
  const [cacheCleared, setCacheCleared] = useState(false);
  const [localSize] = useState(() => readLocalDataSize());
  const providers = useMemo(() => listProviders(), []);
  const readyProviders = providers.filter(isProviderReady);

  const exportLibrary = () => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const payload = {
      app: APP_NAME,
      exportedAt: new Date().toISOString(),
      tracks: library.allTracks.map((track) => ({
        id: track.id,
        title: track.title,
        artistName: track.artistName,
        albumTitle: track.albumTitle,
        durationSec: track.durationSec,
        provider: track.provider,
      })),
      playlists: library.userPlaylists.map((playlist) => ({
        id: playlist.id,
        name: playlist.name,
        trackIds: playlist.trackIds,
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'lavender-library.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const currentQuality = player.currentTrack
    ? describeAudioQuality(player.currentTrack.audio?.quality, player.currentTrack.audio?.format)
    : null;

  return (
    <Screen
      eyebrow="SETTINGS"
      title="Settings"
      subtitle="Account, playback, library defaults and the real status of every music source."
      actions={
        <>
          <SecondaryButton
            label="Profile"
            icon="person-circle-outline"
            size="sm"
            onPress={() => router.navigate('/profile')}
          />
          <SecondaryButton
            label="Library"
            icon="albums-outline"
            size="sm"
            onPress={() => router.navigate('/library')}
          />
        </>
      }>
      <Surface bordered padding="lg" style={{ gap: theme.spacing.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
          <Icon
            name={auth.user ? 'person-circle-outline' : 'person-outline'}
            size={22}
            color={theme.colors.accent}
          />
          <Text variant="headline">Account</Text>
          {auth.user ? <StatusPill availability="ready" /> : null}
        </View>
        {auth.user ? (
          <>
            <Text variant="secondary" tone="secondary">
              {auth.user.displayName || auth.user.username || 'Listener'} · {auth.user.email}
            </Text>
            <Text variant="caption" tone="tertiary">
              {sync.status === 'syncing'
                ? 'Syncing library metadata…'
                : sync.status === 'idle'
                  ? 'Cloud sync is up to date.'
                  : sync.status === 'offline'
                    ? 'Offline — changes stay on this device and sync later.'
                    : sync.status === 'error'
                      ? 'Sync needs attention; local playback is unaffected.'
                      : 'Sign in on the Account screen to sync playlists and favorites.'}
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
              <PrimaryButton
                label="Edit profile"
                icon="create-outline"
                size="sm"
                onPress={() => router.navigate('/profile')}
              />
              <SecondaryButton
                label="Account & sync"
                icon="cloud-outline"
                size="sm"
                onPress={() => router.navigate('/account')}
              />
              <SecondaryButton
                label="Sign out"
                icon="log-out-outline"
                size="sm"
                onPress={() => void auth.signOut()}
              />
            </View>
          </>
        ) : (
          <>
            <Text variant="secondary" tone="secondary">
              {auth.configured
                ? 'You are listening as a guest. Signing in adds a profile and cross-device sync for playlists and favorites.'
                : 'This build has no Supabase project configured. Accounts and cloud sync are off; the local library still works fully.'}
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
              <PrimaryButton
                label={auth.configured ? 'Sign in' : 'Account setup'}
                icon="log-in-outline"
                size="sm"
                onPress={() => router.navigate('/account')}
              />
              <SecondaryButton
                label="Profile"
                icon="person-circle-outline"
                size="sm"
                onPress={() => router.navigate('/profile')}
              />
            </View>
          </>
        )}
      </Surface>

      <Surface bordered padding="lg" style={{ gap: theme.spacing.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
          <Icon name="speedometer-outline" size={22} color={theme.colors.accent} />
          <Text variant="headline">Audio quality</Text>
        </View>
        <Text variant="secondary" tone="secondary">
          Lavender shows the quality the current source actually reports. A lossy stream is never
          labelled lossless.
        </Text>
        {currentQuality ? (
          <Surface tone="muted" padding="md" style={{ gap: 2 }}>
            <Text variant="caption" tone="tertiary">
              Now playing
            </Text>
            <Text variant="secondary">
              {currentQuality.label} · {currentQuality.detail}
            </Text>
            <Text variant="caption" tone="tertiary">
              {player.currentTrack?.provider
                ? `Streamed from ${player.currentTrack.provider}`
                : 'Local file on this device'}
            </Text>
          </Surface>
        ) : null}
        <View style={{ gap: theme.spacing.xs }}>
          <Text variant="caption" tone="secondary">
            Preferred quality
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
            {QUALITY_OPTIONS.map((option) => (
              <Chip
                key={option.value}
                label={option.label}
                selected={library.preferences.qualityPreference === option.value}
                onPress={() => library.setQualityPreference(option.value)}
              />
            ))}
          </View>
          <Text variant="caption" tone="tertiary">
            Stored on this device. A provider is always played at the quality it actually authorizes:
            the Internet Archive serves the item’s own file (FLAC when the item publishes it), Audius
            serves MP3. This preference cannot upgrade a source that offers no higher tier.
          </Text>
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: theme.spacing.md,
          }}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text variant="secondary">Show technical details</Text>
            <Text variant="caption" tone="tertiary">
              Codec, bit depth, sample rate and bitrate where the source reports them.
            </Text>
          </View>
          <Switch
            value={library.preferences.showQualityDetails}
            onValueChange={library.setShowQualityDetails}
            trackColor={{ false: theme.colors.surfaceStrong, true: theme.colors.accentSubtle }}
            thumbColor={
              library.preferences.showQualityDetails ? theme.colors.accent : theme.colors.textTertiary
            }
            accessibilityLabel="Show technical audio quality details"
          />
        </View>
      </Surface>

      <Surface bordered padding="lg" style={{ gap: theme.spacing.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
          <Icon name="albums-outline" size={22} color={theme.colors.accent} />
          <Text variant="headline">Library defaults</Text>
        </View>
        <View style={{ gap: theme.spacing.xs }}>
          <Text variant="caption" tone="secondary">
            Sort collections by
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
            {SORT_OPTIONS.map((option) => (
              <Chip
                key={option.value}
                label={option.label}
                selected={library.preferences.sort === option.value}
                onPress={() => library.setSort(option.value)}
              />
            ))}
          </View>
        </View>
        <View style={{ gap: theme.spacing.xs }}>
          <Text variant="caption" tone="secondary">
            Default layout
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
            {VIEW_OPTIONS.map((option) => (
              <Chip
                key={option.value}
                label={option.label}
                selected={library.preferences.view === option.value}
                onPress={() => library.setView(option.value)}
              />
            ))}
          </View>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
          <SecondaryButton
            label="Personalization"
            icon="sparkles-outline"
            size="sm"
            onPress={() => router.navigate('/personalization')}
          />
          <SecondaryButton
            label={`Clear searches (${library.recentSearches.length})`}
            icon="close-circle-outline"
            size="sm"
            disabled={library.recentSearches.length === 0}
            onPress={library.clearSearches}
          />
        </View>
      </Surface>

      <Surface bordered padding="lg" style={{ gap: theme.spacing.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
          <Icon name="server-outline" size={22} color={theme.colors.accent} />
          <Text variant="headline" style={{ flex: 1 }}>
            Data & storage
          </Text>
          {localSize !== null ? (
            <Text variant="caption" tone="tertiary">
              {formatBytes(localSize)}
            </Text>
          ) : null}
        </View>
        <Text variant="secondary" tone="secondary">
          Playlists, favorites, listening history and preferences live on this device. Imported
          audio files are not counted here and are never uploaded. A copy of the catalog can be
          exported as JSON at any time.
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
          <SecondaryButton
            label="Clear provider cache"
            icon="cloud-offline-outline"
            size="sm"
            onPress={() => {
              clearProviderSearchCache();
              setCacheCleared(true);
            }}
          />
          {Platform.OS === 'web' ? (
            <SecondaryButton
              label="Export library"
              icon="download-outline"
              size="sm"
              onPress={exportLibrary}
            />
          ) : null}
        </View>
        {cacheCleared ? (
          <Text variant="caption" tone="tertiary">
            Provider search cache cleared — the next search asks the catalogs again.
          </Text>
        ) : null}
      </Surface>

      <View style={{ gap: theme.spacing.md }}>
        <SectionHeader
          title="Music sources"
          subtitle={
            isOnlineMusicEnabled()
              ? `${pluralize(readyProviders.length, 'source')} ready · ${providers.length - readyProviders.length} blocked`
              : 'Online music is disabled in this build'
          }
        />
        <View style={{ gap: theme.spacing.sm }}>
          {providers.map((provider) => {
            const status = getProviderStatus(provider);
            return (
              <Surface key={provider.id} bordered padding="lg" style={{ gap: theme.spacing.sm }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
                  <Icon
                    name={status.availability === 'ready' ? 'globe-outline' : 'lock-closed-outline'}
                    size={20}
                    color={
                      status.availability === 'ready'
                        ? theme.colors.success
                        : theme.colors.textSecondary
                    }
                  />
                  <Text variant="headline" style={{ flex: 1 }}>
                    {provider.name}
                  </Text>
                  <StatusPill availability={status.availability} />
                </View>
                <Text variant="secondary" tone="secondary">
                  {provider.description}
                </Text>
                <Text variant="caption" tone="tertiary">
                  {status.reason}
                </Text>
                {status.requirements && status.requirements.length > 0 ? (
                  <View style={{ gap: 2 }}>
                    {status.requirements.map((requirement) => (
                      <View
                        key={requirement}
                        style={{ flexDirection: 'row', alignItems: 'flex-start', gap: theme.spacing.xs }}>
                        <Text variant="caption" tone="tertiary">
                          •
                        </Text>
                        <Text variant="caption" tone="tertiary" style={{ flex: 1 }}>
                          {requirement}
                        </Text>
                      </View>
                    ))}
                  </View>
                ) : null}
                <Pressable
                  accessibilityRole="link"
                  accessibilityLabel={`Open ${provider.name} developer documentation`}
                  onPress={() => void Linking.openURL(provider.docsUrl).catch(() => undefined)}>
                  <Text variant="caption" tone="accent" style={{ fontWeight: '600' }}>
                    Developer documentation
                  </Text>
                </Pressable>
              </Surface>
            );
          })}
        </View>
      </View>

      {Platform.OS === 'web' ? (
        <Surface bordered padding="lg" style={{ gap: theme.spacing.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
            <Icon name="keypad-outline" size={22} color={theme.colors.accent} />
            <Text variant="headline">Keyboard shortcuts</Text>
          </View>
          <Text variant="secondary" tone="secondary">
            Desktop only. Shortcuts pause automatically while you type in a search or text field.
          </Text>
          <View style={{ gap: theme.spacing.xs }}>
            {KEYBOARD_SHORTCUTS.map((shortcut) => (
              <View
                key={shortcut.keys}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: theme.spacing.md,
                  paddingVertical: 5,
                }}>
                <Text variant="secondary" style={{ flex: 1 }}>
                  {shortcut.action}
                </Text>
                <Surface tone="muted" padding="sm" style={{ borderRadius: theme.radius.sm }}>
                  <Text variant="caption" tone="secondary">
                    {shortcut.keys}
                  </Text>
                </Surface>
              </View>
            ))}
          </View>
        </Surface>
      ) : null}

      <Surface bordered padding="lg" style={{ gap: theme.spacing.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
          <Icon name="shield-checkmark-outline" size={22} color={theme.colors.accent} />
          <Text variant="headline">Privacy & data</Text>
        </View>
        <Text variant="secondary" tone="secondary">
          Imported audio stays on the device that imported it. Only playlist, favorite, preference
          and listening-history metadata can sync when you sign in.
        </Text>
        {confirmReset ? (
          <Surface tone="muted" padding="md" style={{ gap: theme.spacing.sm }}>
            <Text variant="secondary">
              Reset your taste profile? This clears listening history and dismissed
              recommendations. Favorites and playlists are kept.
            </Text>
            <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
              <PrimaryButton
                label="Reset taste profile"
                icon="refresh"
                size="sm"
                onPress={() => {
                  library.resetTasteProfile();
                  setConfirmReset(false);
                }}
              />
              <SecondaryButton label="Cancel" size="sm" onPress={() => setConfirmReset(false)} />
            </View>
          </Surface>
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
            <SecondaryButton
              label="Reset taste profile"
              icon="refresh"
              size="sm"
              onPress={() => setConfirmReset(true)}
            />
            <SecondaryButton
              label="Listening history"
              icon="time-outline"
              size="sm"
              onPress={() => router.navigate('/personalization')}
            />
          </View>
        )}
      </Surface>

      <Surface bordered padding="lg" style={{ gap: theme.spacing.xs }}>
        <Text variant="headline">About</Text>
        <Text variant="secondary" tone="secondary">
          {APP_NAME} is a dark-only, local-first player. The interface has no light theme by design.
        </Text>
        <Text variant="caption" tone="tertiary">
          {pluralize(library.allTracks.length, 'track')} in your merged library ·{' '}
          {pluralize(library.userPlaylists.length, 'playlist')}
        </Text>
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: theme.spacing.sm,
            marginTop: theme.spacing.sm,
          }}>
          <SecondaryButton
            label="Terms of Service"
            icon="document-text-outline"
            size="sm"
            onPress={() => router.navigate('/terms')}
          />
          <SecondaryButton
            label="Privacy Policy"
            icon="shield-checkmark-outline"
            size="sm"
            onPress={() => router.navigate('/privacy')}
          />
        </View>
      </Surface>
    </Screen>
  );
}
