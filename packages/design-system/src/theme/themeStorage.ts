import { Platform } from 'react-native';

import type { ThemeMode } from './ThemeProvider';

const STORAGE_KEY = 'lavender.theme-mode';

/**
 * A place to keep the user's theme choice. Lavender is dark-only, so this
 * module always reads and writes `dark`; the adapter stays because the
 * provider contract is still useful for a future appearance setting.
 */
export interface ThemeModeStorage {
  read(): ThemeMode | null;
  write(mode: ThemeMode): void;
}

function isThemeMode(value: unknown): value is ThemeMode {
  return value === 'light' || value === 'dark' || value === 'system';
}

/** Web adapter: `localStorage`, so the choice survives a reload. */
const webStorage: ThemeModeStorage = {
  read() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      // A stale light/system choice is normalised to dark on read.
      return isThemeMode(raw) ? 'dark' : null;
    } catch {
      return null;
    }
  },
  write(mode) {
    try {
      window.localStorage.setItem(STORAGE_KEY, mode === 'light' ? 'dark' : mode);
    } catch {
      // Persisting is best-effort; the in-memory choice still applies.
    }
  },
};

let registered: ThemeModeStorage | null = null;

export function setThemeModeStorage(storage: ThemeModeStorage | null): void {
  registered = storage;
}

function activeStorage(): ThemeModeStorage | null {
  if (registered) return registered;
  if (Platform.OS === 'web' && typeof window !== 'undefined') return webStorage;
  return null;
}

/** The persisted mode, or `null` when nothing valid is stored. */
export function readStoredThemeMode(): ThemeMode | null {
  const stored = activeStorage()?.read() ?? null;
  return stored ? 'dark' : null;
}

/** Persist the mode; a no-op where no storage adapter is available. */
export function writeStoredThemeMode(mode: ThemeMode): void {
  activeStorage()?.write(mode === 'light' ? 'dark' : mode);
}
