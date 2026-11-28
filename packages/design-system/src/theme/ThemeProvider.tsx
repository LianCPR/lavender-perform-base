import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

import type { AppScheme, Theme } from './theme';
import { createTheme } from './theme';
import { writeStoredThemeMode } from './themeStorage';

/** Kept for API compatibility. The app is dark-only. */
export type ThemeMode = AppScheme | 'system';

export interface ThemeContextValue {
  theme: Theme;
  /** Always `dark`. */
  mode: ThemeMode;
  /** Always `dark`. */
  scheme: AppScheme;
  /** No-op retained for components written against the old API. */
  setMode: (mode: ThemeMode) => void;
  /** True when the OS asks for reduced motion. */
  reducedMotion: boolean;
  /** True when the OS asks for reduced transparency. */
  reducedTransparency: boolean;
  /** True when the OS asks for increased contrast. */
  increasedContrast: boolean;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);

export interface ThemeProviderProps {
  children: ReactNode;
  initialMode?: ThemeMode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [reducedTransparency, setReducedTransparency] = useState(false);
  const [increasedContrast, setIncreasedContrast] = useState(false);

  const theme = useMemo(() => createTheme('dark'), []);

  // The browser chrome (scrollbars, form controls, overscroll area) is pinned
  // to black so no white gutter can ever flash through the dark interface.
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    document.documentElement.style.colorScheme = 'dark';
    document.documentElement.style.backgroundColor = '#000000';
    document.body.style.backgroundColor = '#000000';
  }, []);

  useEffect(() => {
    if (Platform.OS === 'web') {
      if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
      const query = window.matchMedia('(prefers-reduced-motion: reduce)');
      setReducedMotion(query.matches);
      const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
      query.addEventListener('change', onChange);
      return () => query.removeEventListener('change', onChange);
    }

    let cancelled = false;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (!cancelled) setReducedMotion(enabled);
      })
      .catch(() => undefined);
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReducedMotion,
    );

    return () => {
      cancelled = true;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (Platform.OS === 'web') {
      if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
      const query = window.matchMedia('(prefers-reduced-transparency: reduce)');
      setReducedTransparency(query.matches);
      const onChange = (event: MediaQueryListEvent) => setReducedTransparency(event.matches);
      query.addEventListener('change', onChange);
      return () => query.removeEventListener('change', onChange);
    }

    let cancelled = false;
    AccessibilityInfo.isReduceTransparencyEnabled?.()
      .then((enabled) => {
        if (!cancelled) setReducedTransparency(enabled);
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (Platform.OS === 'web') {
      if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
      const query = window.matchMedia('(prefers-contrast: more)');
      setIncreasedContrast(query.matches);
      const onChange = (event: MediaQueryListEvent) => setIncreasedContrast(event.matches);
      query.addEventListener('change', onChange);
      return () => query.removeEventListener('change', onChange);
    }

    const accessibility = AccessibilityInfo as typeof AccessibilityInfo & {
      isHighTextContrastEnabled?: () => Promise<boolean>;
    };
    let cancelled = false;
    accessibility.isHighTextContrastEnabled?.()
      .then((enabled) => {
        if (!cancelled) setIncreasedContrast(enabled);
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, []);

  const setMode = useCallback((_next: ThemeMode) => {
    // Dark-only: ignore theme changes and normalise any stored value.
    writeStoredThemeMode('dark');
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      mode: 'dark',
      scheme: 'dark',
      setMode,
      reducedMotion,
      reducedTransparency,
      increasedContrast,
    }),
    [theme, setMode, reducedMotion, reducedTransparency, increasedContrast],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
