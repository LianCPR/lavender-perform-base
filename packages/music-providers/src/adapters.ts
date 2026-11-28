import type {
  MusicProvider,
  ProviderCapabilities,
  ProviderStatus,
} from './types.ts';

const NO_CAPABILITIES: ProviderCapabilities = {
  search: { tracks: false, albums: false, artists: false, playlists: false },
  metadata: { track: false, album: false, artist: false, playlist: false },
  artwork: false,
  playback: 'none',
  home: false,
  personalization: { saveToProvider: false, userLibrary: false },
  authentication: 'oauth_pkce',
  attribution: { required: true, label: '', url: '' },
};

function unavailableProvider(options: {
  id: string;
  name: string;
  description: string;
  docsUrl: string;
  status: ProviderStatus;
  authentication?: ProviderCapabilities['authentication'];
}): MusicProvider {
  return {
    id: options.id,
    name: options.name,
    description: options.description,
    docsUrl: options.docsUrl,
    status: options.status,
    capabilities: {
      ...NO_CAPABILITIES,
      authentication: options.authentication ?? NO_CAPABILITIES.authentication,
      attribution: { required: true, label: options.name, url: options.docsUrl },
    },
  };
}

/**
 * Honest placeholders for catalogs Lavender cannot legally or technically use
 * yet. They have no search or playback methods, so no UI can accidentally
 * present them as working. Settings lists the exact blockers.
 */
export const soundCloudProvider = unavailableProvider({
  id: 'soundcloud',
  name: 'SoundCloud',
  description: 'Artist uploads and independent releases from SoundCloud.',
  docsUrl: 'https://developers.soundcloud.com/docs/api/guide',
  authentication: 'oauth_pkce',
  status: {
    availability: 'needs-credentials',
    reason:
      'A SoundCloud developer app and OAuth credentials are required. Streams also depend on each track’s own licensing and the API’s rate limits.',
    requirements: [
      'SoundCloud developer application (client ID and secret)',
      'OAuth 2.1 redirect URI registered with SoundCloud',
      'Per-track stream permission from the SoundCloud API',
    ],
  },
});

export const spotifyProvider = unavailableProvider({
  id: 'spotify',
  name: 'Spotify',
  description: 'Spotify catalog metadata and account library integration.',
  docsUrl: 'https://developer.spotify.com/documentation/web-api',
  authentication: 'oauth_pkce',
  status: {
    availability: 'needs-credentials',
    reason:
      'Spotify Web API credentials, a registered redirect URI and a Premium account are required. Spotify does not permit third-party apps to stream its audio independently; playback would have to use Spotify Connect or the Web Playback SDK.',
    requirements: [
      'Spotify developer app (client ID and secret)',
      'OAuth PKCE redirect URI',
      'Spotify Premium for Web Playback SDK playback',
      'Spotify Connect device authorization for remote playback',
    ],
  },
});

export const appleMusicProvider = unavailableProvider({
  id: 'apple-music',
  name: 'Apple Music',
  description: 'Apple Music catalog metadata and MusicKit playback.',
  docsUrl: 'https://developer.apple.com/documentation/applemusicapi',
  authentication: 'oauth_pkce',
  status: {
    availability: 'needs-credentials',
    reason:
      'An Apple Developer team, a MusicKit identifier, a signed developer token and an Apple Music subscription are required. Audio is played through MusicKit, not by extracting stream URLs.',
    requirements: [
      'Apple Developer Program membership',
      'MusicKit identifier and private key',
      'Server-signed developer token',
      'Apple Music subscription and MusicKit user authorization',
    ],
  },
});

export const nctProvider = unavailableProvider({
  id: 'nct',
  name: 'NCT',
  description: 'NCT catalog integration.',
  docsUrl: 'https://www.nhaccuatui.com',
  authentication: 'api_key',
  status: {
    availability: 'unavailable',
    reason:
      'NCT does not publish a documented public developer API or licensing terms for third-party playback. There is no authorized integration to build in this app.',
    requirements: [
      'Documented public API and authentication scheme',
      'Written playback/licensing agreement',
    ],
  },
});
