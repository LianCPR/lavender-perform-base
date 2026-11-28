import { useLibrary } from '@lavender/music-library';
import { usePlayer } from '@lavender/music-player';
import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';

/** Skip / jump distance for the arrow keys, in seconds. */
const SEEK_STEP = 5;
const SEEK_LONG_STEP = 10;

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

function focusSearch(): void {
  if (typeof document === 'undefined') return;
  const selector = 'input[type="search"], input[role="searchbox"], input[aria-label*="Search"]';
  const input = document.querySelector<HTMLInputElement>(selector);
  if (!input) return;
  input.focus();
  input.select();
}

/**
 * Desktop keyboard shortcuts.
 *
 * One listener on the window, bound once: every action reads the current player
 * and library from a ref, so pressing a key never re-registers or works from a
 * stale closure. Keys are ignored while a text field has focus, so typing a
 * search for "k" does not pause the music.
 *
 * Web only — a native app has media keys and the OS media session instead.
 */
export function useKeyboardShortcuts(): void {
  const player = usePlayer();
  const library = useLibrary();
  const router = useRouter();
  const latest = useRef({ player, library, router });
  const volumeBeforeMute = useRef(1);

  useEffect(() => {
    latest.current = { player, library, router };
  });

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTypingTarget(event.target)) return;

      const { player: current, library: lib, router: navigator } = latest.current;
      const hasTrack = Boolean(current.currentTrack);

      const seekBy = (delta: number) => {
        if (!hasTrack) return;
        current.seekToSeconds(Math.max(0, current.positionSec + delta));
      };

      switch (event.key) {
        case ' ':
        case 'k':
          if (!hasTrack) return;
          event.preventDefault();
          current.togglePlayback();
          return;
        case 'ArrowRight':
          if (event.shiftKey) {
            if (!hasTrack) return;
            event.preventDefault();
            current.next();
            return;
          }
          if (!hasTrack) return;
          event.preventDefault();
          seekBy(SEEK_STEP);
          return;
        case 'ArrowLeft':
          if (event.shiftKey) {
            if (!hasTrack) return;
            event.preventDefault();
            current.previous();
            return;
          }
          if (!hasTrack) return;
          event.preventDefault();
          seekBy(-SEEK_STEP);
          return;
        case 'l':
          if (!hasTrack) return;
          event.preventDefault();
          seekBy(SEEK_LONG_STEP);
          return;
        case 'j':
          if (!hasTrack) return;
          event.preventDefault();
          seekBy(-SEEK_LONG_STEP);
          return;
        case 'm': {
          event.preventDefault();
          if (current.volume > 0) {
            volumeBeforeMute.current = current.volume;
            current.setVolume(0);
          } else {
            current.setVolume(volumeBeforeMute.current || 0.8);
          }
          return;
        }
        case 'f': {
          const track = current.currentTrack;
          if (!track) return;
          event.preventDefault();
          lib.toggleFavorite(track.id);
          return;
        }
        case '/':
          event.preventDefault();
          navigator.navigate('/search');
          // The route mounts asynchronously; focus once it exists.
          window.setTimeout(focusSearch, 120);
          return;
        case 'Escape':
          if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
          return;
        default:
          return;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
}

/** The list Settings shows. Kept next to the handler so the two cannot drift. */
export const KEYBOARD_SHORTCUTS: { keys: string; action: string }[] = [
  { keys: 'Space / K', action: 'Play or pause' },
  { keys: '→ / ←', action: 'Seek 5 seconds' },
  { keys: 'J / L', action: 'Seek 10 seconds' },
  { keys: 'Shift + → / ←', action: 'Next or previous track' },
  { keys: 'F', action: 'Favorite the current track' },
  { keys: 'M', action: 'Mute or restore volume' },
  { keys: '/', action: 'Jump to search' },
];
