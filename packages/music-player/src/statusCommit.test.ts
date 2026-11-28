import assert from 'node:assert/strict';
import { test } from 'node:test';

import { STATUS_COMMIT_INTERVAL_MS, shouldCommitStatus, type CommittableStatus } from './statusCommit.ts';

function status(overrides: Partial<CommittableStatus> = {}): CommittableStatus {
  return {
    positionSec: 0,
    durationSec: 200,
    isPlaying: true,
    isBuffering: false,
    status: 'playing',
    ...overrides,
  };
}

test('four engine ticks per second collapse to about one React commit per second', () => {
  let previous = status();
  let lastCommitAt = 0;
  let commits = 0;
  // Ten seconds of playback reported every 250 ms.
  for (let tick = 0; tick < 40; tick += 1) {
    const now = tick * 250;
    const next = status({ positionSec: tick * 0.25 });
    if (shouldCommitStatus({ previous, next, now, lastCommitAt })) {
      commits += 1;
      previous = next;
      lastCommitAt = now;
    }
  }
  assert.ok(commits >= 9 && commits <= 11, `expected ~10 commits, got ${commits}`);
});

test('play/pause, buffering, duration and status changes commit immediately', () => {
  const previous = status({ positionSec: 12 });
  const now = 100 + STATUS_COMMIT_INTERVAL_MS / 4;
  const immediate = [
    status({ positionSec: 12.25, isPlaying: false, status: 'paused' }),
    status({ positionSec: 12.25, isBuffering: true, status: 'loading' }),
    status({ positionSec: 12.25, durationSec: 240 }),
    status({ positionSec: 12.25, status: 'error' }),
  ];
  for (const next of immediate) {
    assert.equal(shouldCommitStatus({ previous, next, now, lastCommitAt: 100 }), true);
  }
});

test('paused ticks and sub-frame position noise do not commit', () => {
  const previous = status({ positionSec: 42, isPlaying: false, status: 'paused' });
  assert.equal(
    shouldCommitStatus({
      previous,
      next: status({ positionSec: 42.25, isPlaying: false, status: 'paused' }),
      now: 5000,
      lastCommitAt: 0,
    }),
    false,
  );
  assert.equal(
    shouldCommitStatus({
      previous: status({ positionSec: 10 }),
      next: status({ positionSec: 10.1 }),
      now: 5000,
      lastCommitAt: 0,
    }),
    false,
  );
});
