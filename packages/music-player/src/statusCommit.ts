import type { PlayerStatus } from './types.ts';

/**
 * How often a position-only tick may reach React state.
 *
 * The audio engine reports status four times a second. Progress readouts show
 * seconds, and every `usePlayer()` consumer re-renders on each commit, so the
 * position tick is coalesced to roughly 1 Hz. Anything the listener can act on
 * (play/pause, buffering, track duration, errors) still commits immediately.
 */
export const STATUS_COMMIT_INTERVAL_MS = 950;

export interface CommittableStatus {
  positionSec: number;
  durationSec: number;
  isPlaying: boolean;
  isBuffering: boolean;
  status: PlayerStatus;
}

export interface StatusCommitInput {
  previous: CommittableStatus;
  next: CommittableStatus;
  /** Epoch milliseconds for this tick. */
  now: number;
  /** Epoch milliseconds of the last committed tick. */
  lastCommitAt: number;
}

/**
 * Decide whether an engine status tick should be committed to React state.
 *
 * Position moves only while playing, and only when the readout would actually
 * change or the coalescing window has elapsed; everything else is a discrete
 * change that must be reflected instantly.
 */
export function shouldCommitStatus({
  previous,
  next,
  now,
  lastCommitAt,
}: StatusCommitInput): boolean {
  const durationChanged = Math.abs(next.durationSec - previous.durationSec) > 0.5;
  const discreteChanged =
    durationChanged ||
    next.isPlaying !== previous.isPlaying ||
    next.isBuffering !== previous.isBuffering ||
    next.status !== previous.status;
  if (discreteChanged) return true;

  const positionMoved = Math.abs(next.positionSec - previous.positionSec) >= 0.2;
  if (!positionMoved) return false;
  if (!next.isPlaying) return false;
  return now - lastCommitAt >= STATUS_COMMIT_INTERVAL_MS;
}
