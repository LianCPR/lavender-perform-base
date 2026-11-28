import { useTheme } from '@lavender/design-system';
import { useLibrary } from '@lavender/music-library';
import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { PrimaryButton } from '../buttons/PrimaryButton';
import { EmptyLibraryState } from '../feedback/EmptyLibraryState';
import { PlaylistGrid } from '../library/PlaylistGrid';
import { PlaylistDetail } from '../music/PlaylistDetail';
import { TextPromptSheet } from '../overlays/TextPromptSheet';
import { Screen } from '../Screen';
import { SectionHeader } from '../SectionHeader';

/**
 * Playlists: the listener's own collections first, then the curated catalog.
 * Opening a card shows the existing playlist sheet; creation reuses the same
 * prompt the Library uses, so playlist behaviour stays in one place.
 */
export function PlaylistsScreen() {
  const theme = useTheme();
  const library = useLibrary();
  const [openId, setOpenId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const curated = useMemo(
    () => library.playlists.filter((playlist) => playlist.curated),
    [library.playlists],
  );
  const openPlaylist = openId ? library.playlistById(openId) : undefined;

  return (
    <Screen
      title="Playlists"
      actions={
        <PrimaryButton
          label="New playlist"
          icon="add"
          size="sm"
          onPress={() => setCreating(true)}
        />
      }>
      <View style={{ gap: theme.spacing.md }}>
        <SectionHeader
          title="Your playlists"
          subtitle={
            library.userPlaylists.length > 0
              ? 'Saved on this device'
              : undefined
          }
        />
        {library.userPlaylists.length > 0 ? (
          <PlaylistGrid
            playlists={library.userPlaylists}
            onOpen={(playlist) => setOpenId(playlist.id)}
          />
        ) : (
          <EmptyLibraryState
            icon="list-outline"
            title="No playlists yet"
            description="Create a playlist and add songs from your library."
            actionLabel="New playlist"
            onAction={() => setCreating(true)}
          />
        )}
      </View>

      {curated.length > 0 ? (
        <View style={{ gap: theme.spacing.md }}>
          <SectionHeader title="Curated for Lavender" />
          <PlaylistGrid
            playlists={curated}
            onOpen={(playlist) => setOpenId(playlist.id)}
          />
        </View>
      ) : null}

      <PlaylistDetail
        playlist={openPlaylist ?? null}
        visible={Boolean(openPlaylist)}
        onClose={() => setOpenId(null)}
      />

      <TextPromptSheet
        visible={creating}
        title="New playlist"
        description="Give it a name now; add songs from your library afterwards."
        label="Playlist name"
        confirmLabel="Create"
        onCancel={() => setCreating(false)}
        onSubmit={(name) => {
          library.createPlaylist(name);
          setCreating(false);
        }}
      />
    </Screen>
  );
}
