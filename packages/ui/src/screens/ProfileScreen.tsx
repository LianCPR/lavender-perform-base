import { useAuth, type ProfileVisibility } from '@lavender/backend';
import { useSync } from '../SyncHost';
import { fontFamily, useTheme } from '@lavender/design-system';
import { useLibrary } from '@lavender/music-library';
import { usePlayer } from '@lavender/music-player';
import { pluralize } from '@lavender/shared';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Image, Platform, TextInput, View, type TextStyle } from 'react-native';

import { Icon } from '../Icon';
import { PrimaryButton } from '../buttons/PrimaryButton';
import { SecondaryButton } from '../buttons/SecondaryButton';
import { Chip } from '../Chip';
import { Screen } from '../Screen';
import { SectionHeader } from '../SectionHeader';
import { Surface } from '../Surface';
import { Text } from '../Text';
import { TrackRow } from '../music/TrackRow';

const inputBase: TextStyle = {
  borderWidth: 1,
  borderRadius: 12,
  paddingHorizontal: 12,
  paddingVertical: 10,
  fontSize: 15,
};

const webOutline = Platform.select<TextStyle>({
  web: { outlineStyle: 'none' } as unknown as TextStyle,
});

const VISIBILITY_OPTIONS: { value: ProfileVisibility; label: string; description: string }[] = [
  { value: 'private', label: 'Private', description: 'Only you can see your profile.' },
  { value: 'followers', label: 'Followers', description: 'People you approve can see it.' },
  { value: 'public', label: 'Public', description: 'Anyone with your profile link can see it.' },
];

function initials(name: string | null, email: string): string {
  const source = name?.trim() || email.split('@')[0] || 'L';
  return source
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

function joinedLabel(value: string | null): string {
  if (!value) return 'Joined date not reported';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Joined date not reported';
  return `Joined ${date.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}`;
}

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  multiline = false,
  autoComplete,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  autoComplete?: 'name' | 'username';
}) {
  const theme = useTheme();
  return (
    <View style={{ gap: theme.spacing.xs }}>
      <Text variant="caption" tone="secondary">
        {label}
      </Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.textTertiary}
        accessibilityLabel={label}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete={autoComplete}
        multiline={multiline}
        style={[
          inputBase,
          multiline && { minHeight: 92, textAlignVertical: 'top' },
          {
            borderColor: theme.colors.border,
            backgroundColor: theme.colors.inputBackground,
            color: theme.colors.text,
            fontFamily,
          },
          webOutline,
        ]}
      />
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Surface bordered padding="md" style={{ flexGrow: 1, minWidth: 132, gap: 2 }}>
      <Text variant="sectionHeading">{value}</Text>
      <Text variant="caption" tone="tertiary">
        {label}
      </Text>
    </Surface>
  );
}

/** Account profile: identity, listening stats and editable public fields. */
export function ProfileScreen() {
  const theme = useTheme();
  const router = useRouter();
  const auth = useAuth();
  const sync = useSync();
  const library = useLibrary();
  const player = usePlayer();

  const user = auth.user;
  const [displayName, setDisplayName] = useState(user?.displayName ?? '');
  const [username, setUsername] = useState(user?.username ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl ?? '');
  const [visibility, setVisibility] = useState<ProfileVisibility>(user?.visibility ?? 'private');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setDisplayName(user?.displayName ?? '');
    setUsername(user?.username ?? '');
    setBio(user?.bio ?? '');
    setAvatarUrl(user?.avatarUrl ?? '');
    setVisibility(user?.visibility ?? 'private');
  }, [user]);

  const stats = useMemo(
    () => [
      { label: 'Favorites', value: String(library.favoriteTrackIds.length) },
      { label: 'Playlists', value: String(library.userPlaylists.length) },
      {
        label: 'Saved online',
        value: String(
          library.savedOnlineTracks.length +
            library.savedOnlineAlbums.length +
            library.followedOnlineArtists.length +
            library.savedOnlinePlaylists.length,
        ),
      },
      { label: 'Listens recorded', value: String(library.listeningHistory.length) },
    ],
    [library],
  );

  const save = async () => {
    setNotice(null);
    setBusy(true);
    try {
      const saved = await auth.updateProfile({
        displayName,
        username,
        bio,
        avatarUrl,
        visibility,
      });
      if (saved) setNotice('Profile saved.');
    } finally {
      setBusy(false);
    }
  };

  const avatarLabel = initials(user?.displayName ?? displayName, user?.email ?? '');
  const visibilityCopy = VISIBILITY_OPTIONS.find((option) => option.value === visibility);

  return (
    <Screen
      eyebrow="PROFILE"
      title={user?.displayName || user?.username || 'Your profile'}
      subtitle="Your identity, listening stats and what other people can see."
      actions={
        <>
          <SecondaryButton
            label="Settings"
            icon="settings-outline"
            size="sm"
            onPress={() => router.navigate('/settings')}
          />
          <SecondaryButton
            label="Account & sync"
            icon="cloud-outline"
            size="sm"
            onPress={() => router.navigate('/account')}
          />
        </>
      }>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.xl }}>
        <Surface bordered padding="lg" style={{ flexGrow: 1, flexBasis: 320, gap: theme.spacing.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.lg }}>
            <View
              style={{
                width: 76,
                height: 76,
                borderRadius: theme.radius.pill,
                overflow: 'hidden',
                backgroundColor: theme.colors.accentSubtle,
                borderWidth: 1,
                borderColor: theme.colors.borderStrong,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              {user?.avatarUrl ? (
                <Image
                  source={{ uri: user.avatarUrl }}
                  accessibilityLabel="Profile photo"
                  style={{ width: '100%', height: '100%' }}
                />
              ) : (
                <Text variant="largeHeading" tone="accent">
                  {avatarLabel || 'L'}
                </Text>
              )}
            </View>
            <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
              <Text variant="headline" numberOfLines={1}>
                {user?.displayName || 'Local listener'}
              </Text>
              <Text variant="caption" tone="secondary" numberOfLines={1}>
                {user?.username ? `@${user.username}` : user?.email || 'Not signed in'}
              </Text>
              <Text variant="caption" tone="tertiary">
                {user ? joinedLabel(user.joinedAt) : 'Your library stays on this device.'}
              </Text>
            </View>
          </View>

          {user?.bio ? (
            <Text variant="secondary" tone="secondary">
              {user.bio}
            </Text>
          ) : (
            <Text variant="secondary" tone="tertiary">
              No bio yet. Add a short line so your profile feels like yours.
            </Text>
          )}

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs }}>
              <Icon name="eye-outline" size={15} color={theme.colors.textTertiary} />
              <Text variant="caption" tone="tertiary">
                {visibilityCopy?.label ?? 'Private'} profile
              </Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs }}>
              <Icon
                name={auth.configured ? 'cloud-done-outline' : 'cloud-offline-outline'}
                size={15}
                color={theme.colors.textTertiary}
              />
              <Text variant="caption" tone="tertiary">
                {auth.configured
                  ? sync.status === 'idle'
                    ? 'Synced with the cloud'
                    : 'Cloud sync available'
                  : 'Local-only account'}
              </Text>
            </View>
          </View>
        </Surface>

        <View style={{ flexGrow: 1, flexBasis: 280, gap: theme.spacing.md }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
            {stats.map((stat) => (
              <Stat key={stat.label} label={stat.label} value={stat.value} />
            ))}
          </View>
          <Surface bordered padding="md" style={{ gap: theme.spacing.xs }}>
            <Text variant="caption" tone="tertiary">
              Currently playing
            </Text>
            <Text variant="secondary" numberOfLines={1}>
              {player.currentTrack
                ? `${player.currentTrack.title} · ${player.currentTrack.artistName}`
                : 'Nothing playing right now'}
            </Text>
            <Text variant="caption" tone="tertiary">
              {pluralize(library.allTracks.length, 'track')} available ·{' '}
              {pluralize(library.recentTracks.length, 'recent play')}
            </Text>
          </Surface>
        </View>
      </View>

      {!auth.configured ? (
        <Surface bordered padding="lg" style={{ gap: theme.spacing.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
            <Icon name="cloud-offline-outline" size={20} color={theme.colors.textSecondary} />
            <Text variant="headline">Local profile</Text>
          </View>
          <Text variant="secondary" tone="secondary">
            This build has no Supabase project configured, so there is no online profile to edit.
            Your library, favorites and playlists still work and stay on this device.
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
            <SecondaryButton
              label="Account setup"
              icon="key-outline"
              size="sm"
              onPress={() => router.navigate('/account')}
            />
            <SecondaryButton
              label="Library"
              icon="albums-outline"
              size="sm"
              onPress={() => router.navigate('/library')}
            />
          </View>
        </Surface>
      ) : !user ? (
        <Surface bordered padding="lg" style={{ gap: theme.spacing.md }}>
          <Text variant="headline">Sign in to build your profile</Text>
          <Text variant="secondary" tone="secondary">
            An account adds a username, bio and cross-device sync for playlists and favorites.
            Imported audio files never leave this device.
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
            <PrimaryButton
              label="Sign in or create account"
              icon="log-in-outline"
              size="sm"
              onPress={() => router.navigate('/account')}
            />
          </View>
        </Surface>
      ) : (
        <Surface bordered padding="lg" style={{ gap: theme.spacing.md }}>
          <SectionHeader
            title="Edit profile"
            subtitle="These fields are stored in your Supabase profile row."
          />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.md }}>
            <View style={{ flexGrow: 1, flexBasis: 240 }}>
              <Field
                label="Display name"
                value={displayName}
                onChangeText={setDisplayName}
                placeholder="How your name appears"
                autoComplete="name"
              />
            </View>
            <View style={{ flexGrow: 1, flexBasis: 240 }}>
              <Field
                label="Username"
                value={username}
                onChangeText={setUsername}
                placeholder="letters, numbers, dots or underscores"
                autoComplete="username"
              />
            </View>
          </View>
          <Field
            label="Bio"
            value={bio}
            onChangeText={setBio}
            placeholder="A short line about your taste (280 characters max)"
            multiline
          />
          <Field
            label="Avatar URL"
            value={avatarUrl}
            onChangeText={setAvatarUrl}
            placeholder="https://…"
          />
          <View style={{ gap: theme.spacing.xs }}>
            <Text variant="caption" tone="secondary">
              Profile visibility
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
              {VISIBILITY_OPTIONS.map((option) => (
                <Chip
                  key={option.value}
                  label={option.label}
                  selected={visibility === option.value}
                  onPress={() => setVisibility(option.value)}
                />
              ))}
            </View>
            <Text variant="caption" tone="tertiary">
              {visibilityCopy?.description}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
            <PrimaryButton
              label="Save profile"
              icon="checkmark"
              size="sm"
              loading={busy}
              onPress={save}
            />
            <SecondaryButton
              label="Sign out"
              icon="log-out-outline"
              size="sm"
              onPress={() => void auth.signOut()}
            />
          </View>
          {notice ? (
            <Text variant="caption" tone="accent" accessibilityLiveRegion="polite">
              {notice}
            </Text>
          ) : null}
          {auth.error ? (
            <Text
              variant="caption"
              style={{ color: theme.colors.danger }}
              accessibilityLiveRegion="assertive">
              {auth.error}
            </Text>
          ) : null}
        </Surface>
      )}

      <View style={{ gap: theme.spacing.md }}>
        <SectionHeader title="Recently played" subtitle="From this device" />
        {library.recentTracks.length > 0 ? (
          <Surface bordered padding="sm">
            {library.recentTracks.slice(0, 6).map((track, index) => (
              <TrackRow
                key={track.id}
                track={track}
                divider={index > 0}
                showAlbum
                isCurrent={player.currentTrack?.id === track.id}
                isPlaying={player.isPlaying && player.currentTrack?.id === track.id}
                isFavorite={library.isFavorite(track.id)}
                onPress={() => {
                  const queue = library.tracksForAlbum(track.albumId);
                  player.play(track, queue.length > 0 ? queue : [track]);
                }}
                onToggleFavorite={() => library.toggleFavorite(track.id)}
              />
            ))}
          </Surface>
        ) : (
          <Text variant="callout" tone="secondary">
            Play something and your recent tracks will appear here.
          </Text>
        )}
      </View>
    </Screen>
  );
}
