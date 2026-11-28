import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  archiveAudioFile,
  archiveAudioFiles,
  archiveDownloadUrl,
  archiveProviderTrackId,
  archiveTrackId,
  mapArchiveTrack,
  mapUnplayableArchiveTrack,
  parseArchiveDuration,
  splitArchiveTrackId,
  type ArchiveMetadata,
  type ArchiveSearchDoc,
} from './map.ts';

const doc: ArchiveSearchDoc = {
  identifier: 'stigae002',
  title: 'Favela EP',
  creator: 'Stiga',
  year: 2011,
  licenseurl: 'http://creativecommons.org/licenses/by-nc-sa/3.0/',
};

const metadata: ArchiveMetadata = {
  metadata: {
    title: 'Favela EP',
    creator: 'Stiga',
    licenseurl: 'http://creativecommons.org/licenses/by-nc-sa/3.0/',
  },
  files: [
    { name: 'cover.jpg', format: 'JPEG' },
    { name: 'stigae002_files.xml', format: 'Metadata' },
    { name: '01_Sunrise.mp3', format: 'VBR MP3', length: '186.51', title: 'Sunrise' },
    { name: '01_Sunrise.flac', format: 'Flac', length: '186.51', title: 'Sunrise' },
  ],
};

test('durations parse from seconds and clock formats', () => {
  assert.equal(parseArchiveDuration('186.51'), 187);
  assert.equal(parseArchiveDuration(214.4), 214);
  assert.equal(parseArchiveDuration('10:58'), 658);
  assert.equal(parseArchiveDuration('1:02:03'), 3723);
  assert.equal(parseArchiveDuration(undefined), 0);
  assert.equal(parseArchiveDuration('unreadable'), 0);
});

test('only decodable audio files are accepted, with honest quality', () => {
  const flac = archiveAudioFile({ name: 'a.flac', format: 'Flac', length: '200' });
  assert.equal(flac?.format, 'flac');
  assert.equal(flac?.quality.lossless, true);
  assert.equal(flac?.quality.codec, 'FLAC');

  const wav = archiveAudioFile({ name: 'a.wav', format: 'WAVE' });
  assert.equal(wav?.quality.codec, 'PCM');
  assert.equal(wav?.quality.lossless, true);

  const vbr = archiveAudioFile({ name: 'a.mp3', format: 'VBR MP3' });
  assert.equal(vbr?.quality.lossless, false);
  assert.equal(vbr?.quality.bitrateKbps, undefined, 'VBR bitrate is not invented');

  const cbr = archiveAudioFile({ name: 'a.mp3', format: '128Kbps MP3' });
  assert.equal(cbr?.quality.bitrateKbps, 128);

  assert.equal(archiveAudioFile({ name: 'a.ogg', format: 'Ogg Vorbis' }), null);
  assert.equal(archiveAudioFile({ name: 'a.m3u', format: '128Kbps M3U' }), null);
  assert.equal(archiveAudioFile({ name: 'cover.jpg', format: 'JPEG' }), null);
});

test('the best available file wins, so FLAC is not downgraded to MP3', () => {
  const files = archiveAudioFiles(metadata.files);
  assert.equal(files.length, 2);
  assert.equal(files[0]?.name, '01_Sunrise.flac');
  assert.equal(files[1]?.name, '01_Sunrise.mp3');
  assert.deepEqual(archiveAudioFiles(undefined), []);
});

test('ids round-trip through the provider id', () => {
  const providerId = archiveProviderTrackId('stigae002', '01 Sunrise (mix).flac');
  assert.equal(providerId, 'stigae002/01 Sunrise (mix).flac');
  assert.deepEqual(splitArchiveTrackId(providerId), {
    identifier: 'stigae002',
    fileName: '01 Sunrise (mix).flac',
  });
  assert.equal(
    archiveTrackId('stigae002', '01 Sunrise (mix).flac'),
    'internet-archive:track:stigae002/01 Sunrise (mix).flac',
  );
  assert.equal(
    archiveDownloadUrl('stigae002', '01 Sunrise (mix).flac'),
    'https://archive.org/download/stigae002/01%20Sunrise%20(mix).flac',
  );
});

test('a mapped track names its source and keeps real metadata', () => {
  const file = archiveAudioFiles(metadata.files)[0];
  assert.ok(file);
  const track = mapArchiveTrack(doc, file, metadata);
  assert.equal(track.id, 'internet-archive:track:stigae002/01_Sunrise.flac');
  assert.equal(track.provider, 'internet-archive');
  assert.equal(track.title, 'Sunrise');
  assert.equal(track.artistName, 'Stiga');
  assert.equal(track.albumTitle, 'Favela EP');
  assert.equal(track.durationSec, 187);
  assert.equal(track.artworkUri, 'https://archive.org/services/img/stigae002');
  assert.equal(track.externalUrl, 'https://archive.org/details/stigae002');
  assert.equal(track.streamable, true);
  assert.equal(track.license, 'http://creativecommons.org/licenses/by-nc-sa/3.0/');
  assert.equal(track.audio, undefined, 'search results never fabricate a stream');
});

test('an item with no playable file is refused, not shown as playable', () => {
  const track = mapUnplayableArchiveTrack(doc);
  assert.equal(track.streamable, false);
  assert.equal(track.restriction, 'unavailable');
  assert.equal(track.providerTrackId, '');
});
