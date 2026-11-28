import type {
  ArtworkPalette,
  AudioFormat,
  AudioQuality,
  Track,
} from '@lavender/shared';

export const INTERNET_ARCHIVE_PROVIDER_ID = 'internet-archive';
export const INTERNET_ARCHIVE_DOCS_URL = 'https://archive.org/developers/index.html';

/** One hit from the advancedsearch endpoint. */
export interface ArchiveSearchDoc {
  identifier: string;
  title?: string;
  creator?: string | string[];
  year?: string | number;
  licenseurl?: string;
  downloads?: number;
  date?: string;
}

/** One file listed by the metadata endpoint. */
export interface ArchiveFile {
  name: string;
  format?: string;
  /** Seconds, or "m:ss" / "h:mm:ss" for a few legacy items. */
  length?: string | number;
  title?: string;
  track?: string | number;
  album?: string;
  artist?: string;
  size?: string;
  source?: string;
}

export interface ArchiveMetadata {
  files?: ArchiveFile[];
  metadata?: {
    title?: string;
    creator?: string | string[];
    licenseurl?: string;
    date?: string;
    year?: string | number;
    subject?: string | string[];
  };
  server?: string;
  dir?: string;
  is_dark?: boolean;
}

export interface ArchiveAudioFile {
  name: string;
  format: AudioFormat;
  quality: AudioQuality;
  durationSec: number;
  /** Higher is better; used only to choose between files of one item. */
  rank: number;
}

const PALETTES: ArtworkPalette[] = ['lavender', 'haze', 'ocean', 'sage', 'rose', 'dusk', 'plum', 'ember'];

/** Stable palette so an item keeps the same placeholder everywhere. */
export function paletteForId(seed: string): ArtworkPalette {
  let hash = 0;
  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) >>> 0;
  }
  return PALETTES[hash % PALETTES.length] ?? 'haze';
}

export function archiveTrackId(identifier: string, fileName: string): string {
  return `${INTERNET_ARCHIVE_PROVIDER_ID}:track:${identifier}/${fileName}`;
}

export function archiveItemId(identifier: string): string {
  return `${INTERNET_ARCHIVE_PROVIDER_ID}:item:${identifier}`;
}

export function archiveArtistId(creator: string): string {
  return `${INTERNET_ARCHIVE_PROVIDER_ID}:artist:${creator.trim().toLowerCase()}`;
}

/** Provider-native id used by `getTrack`/`resolvePlayback`. */
export function archiveProviderTrackId(identifier: string, fileName: string): string {
  return `${identifier}/${fileName}`;
}

/** Splits `identifier/file.mp3` without touching slashes inside the file name. */
export function splitArchiveTrackId(providerTrackId: string): { identifier: string; fileName: string } {
  const separator = providerTrackId.indexOf('/');
  if (separator < 0) return { identifier: providerTrackId, fileName: '' };
  return {
    identifier: providerTrackId.slice(0, separator),
    fileName: providerTrackId.slice(separator + 1),
  };
}

export function archiveArtworkUrl(identifier: string): string {
  return `https://archive.org/services/img/${encodeURIComponent(identifier)}`;
}

export function archiveItemUrl(identifier: string): string {
  return `https://archive.org/details/${encodeURIComponent(identifier)}`;
}

/**
 * Download URL for one file. Each path segment is encoded separately so spaces
 * and parentheses survive; archive.org serves byte ranges from this endpoint,
 * which is what makes seeking work.
 */
export function archiveDownloadUrl(identifier: string, fileName: string): string {
  const encoded = fileName
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  return `https://archive.org/download/${encodeURIComponent(identifier)}/${encoded}`;
}

/** Accepts seconds, "m:ss" and "h:mm:ss"; returns 0 when unreadable. */
export function parseArchiveDuration(value: string | number | undefined): number {
  if (typeof value === 'number') return Number.isFinite(value) && value > 0 ? Math.round(value) : 0;
  if (!value) return 0;
  const text = value.trim();
  if (!text) return 0;
  if (/^\d+(\.\d+)?$/.test(text)) return Math.round(Number(text));
  const parts = text.split(':').map((part) => Number(part));
  if (parts.some((part) => !Number.isFinite(part))) return 0;
  const seconds = parts.reduce((total, part) => total * 60 + part, 0);
  return seconds > 0 ? Math.round(seconds) : 0;
}

function normalizedFormat(file: ArchiveFile): string {
  return (file.format ?? '').trim().toLowerCase();
}

const SKIPPED_FILE = /\.(m3u|m3u8|torrent|xml|sqlite|zip|jpg|jpeg|png|gif|pdf|txt|md5|ffp|log)$/i;

/**
 * Maps one archive file to a playable format.
 *
 * Only containers the app can actually decode are accepted. Derivatives are
 * ranked by fidelity, so an item that ships FLAC is played as FLAC rather than
 * silently downgraded to the 128 kbps MP3 derivative.
 */
export function archiveAudioFile(file: ArchiveFile): ArchiveAudioFile | null {
  if (!file.name || SKIPPED_FILE.test(file.name)) return null;
  const format = normalizedFormat(file);
  const durationSec = parseArchiveDuration(file.length);

  if (format.includes('flac')) {
    return {
      name: file.name,
      format: 'flac',
      quality: { lossless: true, codec: 'FLAC' },
      durationSec,
      rank: 100,
    };
  }
  if (format === 'wave' || format === 'wav' || format.includes('wave')) {
    return {
      name: file.name,
      format: 'wav',
      quality: { lossless: true, codec: 'PCM' },
      durationSec,
      rank: 95,
    };
  }
  if (format.includes('apple lossless') || format.includes('alac')) {
    return {
      name: file.name,
      format: 'm4a',
      quality: { lossless: true, codec: 'ALAC' },
      durationSec,
      rank: 90,
    };
  }
  if (format.includes('aac') || format.includes('m4a')) {
    return {
      name: file.name,
      format: 'aac',
      quality: { lossless: false, codec: 'AAC' },
      durationSec,
      rank: 70,
    };
  }
  if (format.includes('mp3')) {
    const bitrate = /(\d{2,3})\s*kbps/i.exec(format);
    const bitrateKbps = bitrate ? Number(bitrate[1]) : undefined;
    return {
      name: file.name,
      format: 'mp3',
      quality: {
        lossless: false,
        codec: 'MP3',
        // VBR derivatives do not report a bitrate; omitting it is honest.
        ...(bitrateKbps ? { bitrateKbps } : {}),
      },
      durationSec,
      rank: bitrateKbps ? 10 + bitrateKbps / 1000 : 11,
    };
  }
  return null;
}

/** All playable files of an item, best first. */
export function archiveAudioFiles(files: ArchiveFile[] | undefined): ArchiveAudioFile[] {
  if (!files || files.length === 0) return [];
  return files
    .map(archiveAudioFile)
    .filter((file): file is ArchiveAudioFile => file !== null)
    .sort((a, b) => b.rank - a.rank);
}

function creatorName(creator: string | string[] | undefined): string {
  if (Array.isArray(creator)) {
    const joined = creator.map((part) => part.trim()).filter(Boolean).join(', ');
    return joined || 'Internet Archive';
  }
  return creator?.trim() || 'Internet Archive';
}

function docYear(doc: ArchiveSearchDoc): number | undefined {
  const raw = doc.year ?? doc.date;
  if (raw === undefined || raw === null) return undefined;
  const year = Number(String(raw).slice(0, 4));
  return Number.isFinite(year) && year > 0 ? year : undefined;
}

/**
 * Maps one archive item + its best playable file into a track.
 *
 * The item is the unit the catalogue exposes, so the item title is the album and
 * the file title (when present) is the track title. Nothing is invented: a
 * missing creator, year or duration stays missing.
 */
export function mapArchiveTrack(
  doc: ArchiveSearchDoc,
  file: ArchiveAudioFile,
  metadata?: ArchiveMetadata,
): Track {
  const creator = creatorName(metadata?.metadata?.creator ?? doc.creator);
  const itemTitle =
    (metadata?.metadata?.title as string | undefined)?.trim() || doc.title?.trim() || file.name;
  const fileMeta = metadata?.files?.find((entry) => entry.name === file.name);
  const title = fileMeta?.title?.trim() || file.name.replace(/\.[^.]+$/, '').replace(/_/g, ' ').trim();
  const license = metadata?.metadata?.licenseurl ?? doc.licenseurl;

  return {
    id: archiveTrackId(doc.identifier, file.name),
    title: title || itemTitle || 'Untitled',
    artistId: archiveArtistId(creator),
    artistName: creator,
    albumId: archiveItemId(doc.identifier),
    albumTitle: itemTitle || 'Internet Archive',
    durationSec: file.durationSec,
    palette: paletteForId(doc.identifier),
    artworkUri: archiveArtworkUrl(doc.identifier),
    provider: INTERNET_ARCHIVE_PROVIDER_ID,
    providerTrackId: archiveProviderTrackId(doc.identifier, file.name),
    externalUrl: archiveItemUrl(doc.identifier),
    streamable: true,
    license: license ? String(license) : undefined,
    genre: undefined,
  };
}

/**
 * A search hit with no playable audio still maps to a track, but one that is
 * explicitly not streamable — the UI then refuses it with a reason instead of
 * showing a play button that cannot work.
 */
export function mapUnplayableArchiveTrack(doc: ArchiveSearchDoc): Track {
  const creator = creatorName(doc.creator);
  const title = doc.title?.trim() || doc.identifier;
  return {
    id: archiveTrackId(doc.identifier, ''),
    title,
    artistId: archiveArtistId(creator),
    artistName: creator,
    albumId: archiveItemId(doc.identifier),
    albumTitle: title,
    durationSec: 0,
    palette: paletteForId(doc.identifier),
    artworkUri: archiveArtworkUrl(doc.identifier),
    provider: INTERNET_ARCHIVE_PROVIDER_ID,
    providerTrackId: '',
    externalUrl: archiveItemUrl(doc.identifier),
    streamable: false,
    restriction: 'unavailable',
    license: doc.licenseurl ? String(doc.licenseurl) : undefined,
  };
}

export function archiveYear(doc: ArchiveSearchDoc, metadata?: ArchiveMetadata): number | undefined {
  return docYear(doc) ?? (metadata?.metadata?.year ? Number(metadata.metadata.year) : undefined);
}
