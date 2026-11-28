import type {
  AudioFormat,
  AudioQuality,
  ProviderAlbum,
  ProviderArtist,
  ProviderPlaylist,
  Track,
} from '@lavender/shared';

import type { ProviderError } from './errors.ts';

export interface ProviderSearchCapabilities {
  tracks: boolean;
  albums: boolean;
  artists: boolean;
  playlists: boolean;
}

export interface ProviderMetadataCapabilities {
  track: boolean;
  album: boolean;
  artist: boolean;
  playlist: boolean;
}

/**
 * Whether this build can actually use a provider right now.
 *
 * `ready` means requests can be made with the current configuration.
 * `needs-credentials` means an adapter exists in principle but the required
 * developer account, OAuth app or subscription is missing.
 * `unavailable` means there is no documented public API to integrate with.
 */
export type ProviderAvailability = 'ready' | 'needs-credentials' | 'unavailable';

export interface ProviderStatus {
  availability: ProviderAvailability;
  /** Human-readable explanation shown in Settings and Search. */
  reason: string;
  /** Environment variables or account requirements still missing. */
  requirements?: string[];
}

export interface ProviderCapabilities {
  search: ProviderSearchCapabilities;
  metadata: ProviderMetadataCapabilities;
  artwork: boolean;
  /** `stream` = full authorized playback, `preview` = short clips only. */
  playback: 'stream' | 'preview' | 'none';
  /** Provider exposes discovery/trending content for the Home screen. */
  home: boolean;
  /** Saving to an account at the provider (requires user auth), not local save. */
  personalization: {
    saveToProvider: boolean;
    userLibrary: boolean;
  };
  authentication: 'none' | 'api_key' | 'oauth_pkce';
  attribution: {
    required: boolean;
    label: string;
    url: string;
  };
}

export interface ProviderSearchRequest {
  query: string;
  limit?: number;
  offset?: number;
  signal?: AbortSignal;
}

export interface ProviderLookupOptions {
  signal?: AbortSignal;
}

export interface ProviderHomeSection {
  id: string;
  title: string;
  subtitle?: string;
  tracks: Track[];
  playlists: ProviderPlaylist[];
}

export interface ProviderPlaylistDetail {
  playlist: ProviderPlaylist;
  tracks: Track[];
}

export interface ProviderAlbumDetail {
  album: ProviderAlbum;
  tracks: Track[];
}

export interface ProviderArtistDetail {
  artist: ProviderArtist;
  tracks: Track[];
}

export interface ProviderPlaybackRequest {
  track: Track;
  signal?: AbortSignal;
}

export interface ProviderPlaybackSource {
  uri: string;
  mimeType?: string;
  format?: AudioFormat;
  /** Reported quality; omit rather than guessing when the provider is silent. */
  quality?: AudioQuality;
  providerTrackId: string;
  externalUrl?: string;
}

/**
 * The common surface for authorized online catalogs.
 *
 * Methods are optional because not every provider supports every capability;
 * `capabilities` is the single source of truth the UI reads before exposing a
 * feature. Provider-specific code never leaks outside this package.
 */
export interface MusicProvider {
  id: string;
  name: string;
  description: string;
  docsUrl: string;
  capabilities: ProviderCapabilities;
  /** Honest availability for this build. Missing means legacy/unknown. */
  status?: ProviderStatus;

  searchTracks?(request: ProviderSearchRequest): Promise<Track[]>;
  searchAlbums?(request: ProviderSearchRequest): Promise<ProviderAlbum[]>;
  searchArtists?(request: ProviderSearchRequest): Promise<ProviderArtist[]>;
  searchPlaylists?(request: ProviderSearchRequest): Promise<ProviderPlaylist[]>;

  getTrack?(providerTrackId: string, options?: ProviderLookupOptions): Promise<Track | null>;
  getAlbum?(providerAlbumId: string, options?: ProviderLookupOptions): Promise<ProviderAlbumDetail>;
  getArtist?(
    providerArtistId: string,
    options?: ProviderLookupOptions,
  ): Promise<ProviderArtistDetail>;
  getPlaylist?(
    providerPlaylistId: string,
    options?: ProviderLookupOptions,
  ): Promise<ProviderPlaylistDetail>;

  getHome?(options?: ProviderLookupOptions): Promise<ProviderHomeSection[]>;
  resolvePlayback?(request: ProviderPlaybackRequest): Promise<ProviderPlaybackSource>;
  /**
   * Synchronous stream resolution for providers whose play URL is derivable
   * from the track id (the Audius stream endpoint is). Returning a source here
   * lets playback start without an extra network round-trip; the async
   * `resolvePlayback` stays the authority for gates and freshness.
   */
  resolvePlaybackFast?(track: Track): ProviderPlaybackSource | null;
}

export interface ProviderSearchResults {
  tracks: Track[];
  albums: ProviderAlbum[];
  artists: ProviderArtist[];
  playlists: ProviderPlaylist[];
  /** Per-category failures; a partial success still returns data. */
  errors: ProviderError[];
}
