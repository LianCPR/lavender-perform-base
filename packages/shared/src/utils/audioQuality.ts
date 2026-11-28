import type { AudioFormat, AudioQuality } from '../types/music';

const FORMAT_LABELS: Record<AudioFormat, string> = {
  mp3: 'MP3',
  m4a: 'M4A',
  aac: 'AAC',
  wav: 'WAV',
  flac: 'FLAC',
  unknown: 'Audio',
};

/** Only formats that are unambiguously lossless on their own. */
export function isLosslessFormat(format: AudioFormat | undefined): boolean | undefined {
  if (format === 'flac' || format === 'wav') return true;
  if (format === 'mp3' || format === 'aac') return false;
  // M4A may be AAC or ALAC; without a codec report we do not guess.
  return undefined;
}

export function formatAudioFormat(format: AudioFormat | undefined): string | undefined {
  return format ? FORMAT_LABELS[format] : undefined;
}

export function formatSampleRate(sampleRateHz: number | undefined): string | undefined {
  if (!sampleRateHz || sampleRateHz <= 0) return undefined;
  const khz = sampleRateHz / 1000;
  return `${Number.isInteger(khz) ? khz : khz.toFixed(1)} kHz`;
}

export interface AudioQualityDescription {
  /** e.g. `FLAC · Lossless`, `MP3 · Lossy`, `Quality not reported`. */
  label: string;
  /** e.g. `24-bit / 96 kHz`, `320 kbps`, `Bitrate not reported`. */
  detail: string;
  lossless?: boolean;
  codec?: string;
}

/**
 * Describe a playable source without overstating what is known.
 *
 * Lossless is only claimed from an explicit quality report or a format that is
 * lossless by definition. Everything else is either labelled lossy (MP3/AAC) or
 * left as "not reported" (M4A with no codec information).
 */
export function describeAudioQuality(
  quality?: AudioQuality,
  format?: AudioFormat,
): AudioQualityDescription {
  const codec = quality?.codec ?? formatAudioFormat(format);
  const lossless = quality?.lossless ?? isLosslessFormat(format);
  const labelParts = [codec ?? 'Audio'];
  if (lossless === true) labelParts.push('Lossless');
  if (lossless === false) labelParts.push('Lossy');

  const detailParts: string[] = [];
  if (quality?.bitDepth) detailParts.push(`${quality.bitDepth}-bit`);
  const sampleRate = formatSampleRate(quality?.sampleRateHz);
  if (sampleRate) detailParts.push(sampleRate);
  if (quality?.bitrateKbps) detailParts.push(`${quality.bitrateKbps} kbps`);

  return {
    label: labelParts.join(' · '),
    detail: detailParts.length > 0 ? detailParts.join(' / ') : 'Technical details not reported',
    lossless,
    codec,
  };
}
