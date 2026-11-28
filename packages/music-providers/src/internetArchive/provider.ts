import { ProviderError } from '../errors.ts';
import type {
  MusicProvider,
  ProviderCapabilities,
  ProviderPlaybackRequest,
  ProviderPlaybackSource,
  ProviderSearchRequest,
} from '../types.ts';

import {
  fetchArchiveMetadata,
  fetchArchiveMetadataBatch,
  isInternetArchiveEnabled,
  searchArchive,
} from './client.ts';
import {
  INTERNET_ARCHIVE_DOCS_URL,
  INTERNET_ARCHIVE_PROVIDER_ID,
  archiveAudioFiles,
  archiveDownloadUrl,
  archiveItemUrl,
  mapArchiveTrack,
  mapUnplayableArchiveTrack,
  splitArchiveTrackId,
  type ArchiveAudioFile,
  type ArchiveMetadata,
} from './map.ts';

const MIME_TYPES: Record<ArchiveAudioFile['format'], string> = {
  flac: 'audio/flac',
  wav: 'audio/wav',
  m4a: 'audio/mp4',
  aac: 'audio/aac',
  mp3: 'audio/mpeg',
  unknown: 'application/octet-stream',
};

const capabilities: ProviderCapabilities = {
  // The catalogue is item-based: every result is one recording, so there are no
  // separate album/artist/playlist categories to promise.
  search: { tracks: true, albums: false, artists: false, playlists: false },
  metadata: { track: true, album: false, artist: false, playlist: false },
  artwork: true,
  playback: 'stream',
  home: false,
  personalization: { saveToProvider: false, userLibrary: false },
  authentication: 'none',
  attribution: { required: true, label: 'Internet Archive', url: 'https://archive.org' },
};

async function resolveBestFile(
  identifier: string,
  fileName: string,
  signal?: AbortSignal,
): Promise<{ file: ArchiveAudioFile; metadata: ArchiveMetadata }> {
  const metadata = await fetchArchiveMetadata(identifier, signal);
  const files = archiveAudioFiles(metadata.files);
  const exact = fileName ? files.find((candidate) => candidate.name === fileName) : undefined;
  const file = exact ?? files[0];
  if (!file) {
    throw new ProviderError(
      'restricted',
      'This Internet Archive item has no audio file the app can play.',
      { providerId: INTERNET_ARCHIVE_PROVIDER_ID },
    );
  }
  return { file, metadata };
}

/**
 * Internet Archive: public-domain and Creative Commons audio.
 *
 * The advancedsearch and metadata endpoints are public and need no credentials,
 * so this is the second source that can genuinely search and play. Files are
 * served from archive.org with byte ranges, which is what makes seeking work.
 * Quality comes from the file itself: an item that publishes FLAC is played and
 * labelled as lossless, an item with only a 128 kbps derivative is not.
 */
export const internetArchiveProvider: MusicProvider = {
  id: INTERNET_ARCHIVE_PROVIDER_ID,
  name: 'Internet Archive',
  description: 'Public-domain and Creative Commons recordings from archive.org.',
  docsUrl: INTERNET_ARCHIVE_DOCS_URL,
  capabilities,
  status: {
    availability: 'ready',
    reason:
      'Public search and metadata APIs with no credentials. Audio is public domain or Creative Commons, played from the item’s own files; lossless FLAC is labelled only when the item actually publishes it.',
    requirements: ['Attribution to the Internet Archive and the item’s own license'],
  },

  async searchTracks(request: ProviderSearchRequest) {
    const { docs } = await searchArchive(request.query, {
      limit: request.limit ?? 8,
      offset: request.offset,
      signal: request.signal,
    });
    if (docs.length === 0) return [];

    const metadataById = await fetchArchiveMetadataBatch(
      docs.map((doc) => doc.identifier),
      request.signal,
    );

    return docs.map((doc) => {
      const metadata = metadataById.get(doc.identifier);
      const best = archiveAudioFiles(metadata?.files)[0];
      return best
        ? mapArchiveTrack(doc, best, metadata)
        : mapUnplayableArchiveTrack(doc);
    });
  },

  async getTrack(providerTrackId: string, options) {
    const { identifier, fileName } = splitArchiveTrackId(providerTrackId);
    if (!identifier) return null;
    const { file, metadata } = await resolveBestFile(identifier, fileName, options?.signal);
    return mapArchiveTrack(
      {
        identifier,
        title: metadata.metadata?.title,
        creator: metadata.metadata?.creator,
        licenseurl: metadata.metadata?.licenseurl,
      },
      file,
      metadata,
    );
  },

  async resolvePlayback({
    track,
    signal,
  }: ProviderPlaybackRequest): Promise<ProviderPlaybackSource> {
    if (!isInternetArchiveEnabled()) {
      throw new ProviderError('unsupported', 'Online music is turned off in this build.', {
        providerId: INTERNET_ARCHIVE_PROVIDER_ID,
      });
    }
    if (track.provider !== INTERNET_ARCHIVE_PROVIDER_ID) {
      throw new ProviderError('unsupported', 'This track did not come from the Internet Archive.', {
        providerId: INTERNET_ARCHIVE_PROVIDER_ID,
      });
    }

    const { identifier, fileName } = splitArchiveTrackId(track.providerTrackId ?? '');
    if (!identifier) {
      throw new ProviderError('unsupported', 'This result has no playable file attached.', {
        providerId: INTERNET_ARCHIVE_PROVIDER_ID,
      });
    }

    // Re-read the item so a file that was taken down cannot be played from a
    // stale search result.
    const { file } = await resolveBestFile(identifier, fileName, signal);

    return {
      uri: archiveDownloadUrl(identifier, file.name),
      mimeType: MIME_TYPES[file.format],
      format: file.format,
      // Honest quality: the container the file actually is, nothing more.
      quality: file.quality,
      providerTrackId: `${identifier}/${file.name}`,
      externalUrl: archiveItemUrl(identifier),
    };
  },
};
