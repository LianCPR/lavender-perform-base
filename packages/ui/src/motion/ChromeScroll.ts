import { useCallback, useEffect, useReducer } from 'react';
import { Animated, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';

import {
  initialChromeScrollState,
  reduceChromeScroll,
  settleValueFor,
  type ChromeScrollState,
} from './chromeScrollModel';

/**
 * Scroll-driven state for the floating chrome.
 *
 * The tab bar and mini player float over scrolling content, so on a phone they
 * take a strip of every screen. Apple's pattern is to give that space back while
 * the reader moves *down* the page (the gesture that means "more content") and
 * to restore the chrome the moment the reader moves back up (the gesture that
 * means "navigate"). Two things travel through this store:
 *
 * - a boolean, whether the chrome is minimised;
 * - a continuous settle value, how far content has scrolled under the material.
 *
 * The rules themselves live in `chromeScrollModel.ts`, which is pure and tested;
 * this module only owns the store and the `Animated.Value`.
 *
 * A plain module rather than a context, for the same reason as the Now Playing
 * transition store: `Screen` is rendered by every route and should not require
 * a provider in three apps.
 */

const listeners = new Set<() => void>();

/**
 * Continuous material state, 0 at the top of a screen and 1 once content has
 * scrolled under the chrome. It is an `Animated.Value` rather than React state
 * on purpose: scrolling must not re-render a screen, only move an opacity.
 */
const settle = new Animated.Value(0);
/** Last value written, so repeated scroll events at the same step are free. */
let settleValue = 0;
let state: ChromeScrollState = initialChromeScrollState();

function setSettle(offset: number) {
  const next = settleValueFor(offset);
  if (next === settleValue) return;
  settleValue = next;
  settle.setValue(next);
}

function publish(next: ChromeScrollState) {
  const changed = next.collapsed !== state.collapsed;
  state = next;
  if (changed) listeners.forEach((listener) => listener());
}

/** True while the floating chrome should be minimised. */
export function chromeScrollCollapsed(): boolean {
  return state.collapsed;
}

/** The material settle value for the floating chrome (0–1). */
export function useChromeSettle(): Animated.Value {
  return settle;
}

/**
 * Called on navigation and on breakpoint changes: a new screen always starts
 * expanded and clear, so a route never opens with its navigation hidden or its
 * material already settled.
 */
export function resetChromeScroll() {
  state = initialChromeScrollState();
  settleValue = 0;
  settle.setValue(0);
  listeners.forEach((listener) => listener());
}

/** Feeds one vertical scroll position into the store. */
export function reportChromeScroll(offset: number) {
  // The material settles before the collapse threshold: the bar gains body as
  // content reaches it, so hiding it is the second half of one gesture.
  setSettle(offset);
  publish(reduceChromeScroll(state, offset));
}

/** Reactive read of the store, for the shell. */
export function useChromeCollapsed(): boolean {
  const [, force] = useReducer((value: number) => value + 1, 0);
  useEffect(() => {
    listeners.add(force);
    return () => {
      listeners.delete(force);
    };
  }, [force]);
  return state.collapsed;
}

/**
 * Scroll handler props for the one vertical scroll container of a screen.
 * Horizontal rails inside a screen keep their own handlers and never publish.
 */
export function useChromeScrollSource() {
  const onScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    reportChromeScroll(event.nativeEvent.contentOffset.y);
  }, []);
  return { onScroll, scrollEventThrottle: 16 };
}
