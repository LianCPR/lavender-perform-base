import { ProviderError, isAbortError } from '../errors.ts';

import type { ArchiveMetadata, ArchiveSearchDoc } from './map.ts';

declare const process: { env: Record<string, string | undefined> };

export const ARCHIVE_SEARCH_URL = 'https://archive.org/advancedsearch.php';
const METADATA_BASE = 'https://archive.org/metadata';
const MIN_REQUEST_GAP_MS = 90;
const METADATA_TTL_MS = 10 * 60 * 1000;
const MAX_CACHED_ITEMS = 64;
/** A whole item is one search result; this keeps the fan-out predictable. */
const MAX_METADATA_LOOKUPS = 12;

let chain: Promise<unknown> = Promise.resolve();
let lastRequestAt = 0;

const metadataCache = new Map<string, { at: number; value: ArchiveMetadata }>();

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function isInternetArchiveEnabled(): boolean {
  return (process.env.EXPO_PUBLIC_ONLINE_MUSIC ?? '').trim().toLowerCase() !== 'off';
}

function schedule<T>(task: () => Promise<T>): Promise<T> {
  const run = chain.then(async () => {
    const wait = Math.max(0, MIN_REQUEST_GAP_MS - (Date.now() - lastRequestAt));
    if (wait > 0) await delay(wait);
    lastRequestAt = Date.now();
    return task();
  });
  chain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function offline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}

async function requestJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  let response: Response;
  try {
    response = await schedule(() =>
      fetch(url, {
        signal,
        headers: { Accept: 'application/json' },
      }),
    );
  } catch (error) {
    if (isAbortError(error)) throw error;
    throw new ProviderError(
      offline() ? 'offline' : 'unavailable',
      'Could not reach the Internet Archive. Check your connection and try again.',
      { providerId: 'internet-archive', cause: error },
    );
  }

  if (response.status === 429) {
    throw new ProviderError('rate_limited', 'The Internet Archive asked the app to slow down.', {
      providerId: 'internet-archive',
      retryAfterMs: 1500,
    });
  }
  if (response.status === 404) {
    throw new ProviderError('not_found', 'This item is no longer available on the Internet Archive.', {
      providerId: 'internet-archive',
    });
  }
  if (response.status >= 500) {
    throw new ProviderError(
      'unavailable',
      'The Internet Archive is having trouble responding right now.',
      { providerId: 'internet-archive' },
    );
  }
  if (!response.ok) {
    throw new ProviderError('unavailable', `The Internet Archive returned HTTP ${response.status}.`, {
      providerId: 'internet-archive',
    });
  }

  try {
    return (await response.json()) as T;
  } catch (error) {
    if (isAbortError(error)) throw error;
    throw new ProviderError(
      'invalid_response',
      'The Internet Archive returned an unreadable response.',
      { providerId: 'internet-archive', cause: error },
    );
  }
}

interface ArchiveSearchResponse {
  response?: {
    numFound?: number;
    start?: number;
    docs?: ArchiveSearchDoc[];
  };
}

export interface ArchiveSearchOptions {
  limit?: number;
  offset?: number;
  signal?: AbortSignal;
}

/**
 * Full-text search restricted to audio items, ordered by popularity.
 *
 * The advancedsearch endpoint is the documented public search API; it needs no
 * key. Results are items rather than files, so each one is resolved through the
 * metadata endpoint before it can be played.
 */
export async function searchArchive(
  query: string,
  options: ArchiveSearchOptions = {},
): Promise<{ docs: ArchiveSearchDoc[]; total: number }> {
  const limit = Math.min(Math.max(options.limit ?? 8, 1), MAX_METADATA_LOOKUPS);
  const offset = Math.max(options.offset ?? 0, 0);
  const url = new URL(ARCHIVE_SEARCH_URL);
  // Audio items only, and only music-bearing collections: podcasts and
  // audiobooks dominate the raw audio corpus and would drown the catalog.
  url.searchParams.set(
    'q',
    `(${query}) AND mediatype:(audio) AND (collection:(netlabels) OR collection:(audio_music) OR collection:(opensource_audio) OR collection:(78rpm) OR collection:(musicandarts))`,
  );
  for (const field of ['identifier', 'title', 'creator', 'year', 'date', 'licenseurl', 'downloads']) {
    url.searchParams.append('fl[]', field);
  }
  url.searchParams.set('rows', String(limit));
  url.searchParams.set('page', String(Math.floor(offset / limit) + 1));
  url.searchParams.set('sort[]', 'downloads desc');
  url.searchParams.set('output', 'json');

  const payload = await requestJson<ArchiveSearchResponse>(url.toString(), options.signal);
  const docs = payload.response?.docs;
  if (!Array.isArray(docs)) {
    throw new ProviderError('invalid_response', 'The search response had no results array.', {
      providerId: 'internet-archive',
    });
  }
  return { docs, total: Math.max(0, payload.response?.numFound ?? docs.length) };
}

/** Metadata (file list) for one item, cached briefly to keep playback instant. */
export async function fetchArchiveMetadata(
  identifier: string,
  signal?: AbortSignal,
): Promise<ArchiveMetadata> {
  const cached = metadataCache.get(identifier);
  if (cached && Date.now() - cached.at < METADATA_TTL_MS) return cached.value;

  const payload = await requestJson<ArchiveMetadata>(
    `${METADATA_BASE}/${encodeURIComponent(identifier)}`,
    signal,
  );
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new ProviderError('invalid_response', 'The item metadata was empty.', {
      providerId: 'internet-archive',
    });
  }
  if (payload.is_dark) {
    throw new ProviderError('restricted', 'The Internet Archive has taken this item offline.', {
      providerId: 'internet-archive',
    });
  }
  // Item metadata lists every file of an item, so it is not tiny. Keep the
  // cache bounded: a session that browses a lot must not accumulate it forever.
  if (metadataCache.size >= MAX_CACHED_ITEMS) {
    metadataCache.clear();
  }
  metadataCache.set(identifier, { at: Date.now(), value: payload });
  return payload;
}

/** Resolves metadata for several items in parallel, tolerating per-item failures. */
export async function fetchArchiveMetadataBatch(
  identifiers: string[],
  signal?: AbortSignal,
): Promise<Map<string, ArchiveMetadata>> {
  const unique = [...new Set(identifiers.filter(Boolean))].slice(0, MAX_METADATA_LOOKUPS);
  const results = await Promise.allSettled(
    unique.map(async (identifier) => [identifier, await fetchArchiveMetadata(identifier, signal)] as const),
  );
  const map = new Map<string, ArchiveMetadata>();
  for (const result of results) {
    if (result.status === 'fulfilled') map.set(result.value[0], result.value[1]);
  }
  return map;
}

export function clearArchiveMetadataCache(): void {
  metadataCache.clear();
}
