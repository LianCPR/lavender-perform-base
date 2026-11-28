export * from './types.ts';
export * from './errors.ts';
export * from './search.ts';
export {
  getActiveProvider,
  getProvider,
  getProviderStatus,
  isOnlineMusicEnabled,
  isProviderReady,
  listProviders,
  listReadyProviders,
  registerProvider,
  unregisterProvider,
} from './registry.ts';
export {
  appleMusicProvider,
  nctProvider,
  soundCloudProvider,
  spotifyProvider,
} from './adapters.ts';
export { audiusProvider } from './audius/provider.ts';
export { internetArchiveProvider } from './internetArchive/provider.ts';
export {
  INTERNET_ARCHIVE_DOCS_URL,
  INTERNET_ARCHIVE_PROVIDER_ID,
  archiveArtworkUrl,
  archiveAudioFile,
  archiveAudioFiles,
  archiveDownloadUrl,
  archiveItemUrl,
  archiveProviderTrackId,
  archiveTrackId,
  mapArchiveTrack,
  mapUnplayableArchiveTrack,
  parseArchiveDuration,
  splitArchiveTrackId,
} from './internetArchive/map.ts';
export {
  clearArchiveMetadataCache,
  fetchArchiveMetadata,
  isInternetArchiveEnabled,
  searchArchive,
} from './internetArchive/client.ts';
export {
  AUDIUS_APP_NAME,
  AUDIUS_PROVIDER_ID,
  audiusAlbumId,
  audiusArtistId,
  audiusPermalink,
  audiusPlaylistId,
  audiusStreamUrl,
  audiusTrackId,
  nativeId,
  paletteForId,
} from './audius/map.ts';
export { getAudiusBaseUrl, isAudiusEnabled } from './audius/client.ts';
export {
  buildLocalDuplicateIndex,
  clearProviderSearchCache,
  dedupeBy,
  normalizeTitleArtist,
  partitionOnlineDuplicates,
} from './search.ts';

import {
  appleMusicProvider,
  nctProvider,
  soundCloudProvider,
  spotifyProvider,
} from './adapters.ts';
import { audiusProvider } from './audius/provider.ts';
import { internetArchiveProvider } from './internetArchive/provider.ts';
import { registerProvider } from './registry.ts';

// Registering here means both apps only need to import
// `@lavender/music-providers`. Audius is the only ready source; the others are
// visible in Settings with their real blockers instead of pretending to work.
registerProvider(audiusProvider);
registerProvider(internetArchiveProvider);
registerProvider(soundCloudProvider);
registerProvider(spotifyProvider);
registerProvider(appleMusicProvider);
registerProvider(nctProvider);
