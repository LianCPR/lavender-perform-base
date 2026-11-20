/**
 * Pure scroll model for the floating chrome.
 *
 * Kept apart from `ChromeScroll.ts` on purpose: that module owns an
 * `Animated.Value` and a module-level store, neither of which a Node test can
 * run. Everything that decides *what* the chrome does is here, so the rules can
 * be tested without React and without a device.
 */

/** Downward travel, in px, before the chrome minimises. */
export const CHROME_DOWN_TO_COLLAPSE = 32;
/** Upward travel, in px, before it comes back. Smaller: returning is cheap. */
export const CHROME_UP_TO_RESTORE = 24;
/** At (or near) the top the chrome is always expanded. */
export const CHROME_TOP_ZONE = 12;
/**
 * Movement below this, in px, is treated as noise rather than intent. Without
 * it a 2px trackpad wobble would reset the accumulated travel in the other
 * direction, and a jittery scroll would never hide the chrome.
 */
export const CHROME_DEADZONE = 4;
/** Distance over which the material settles, in px. */
export const CHROME_SETTLE_DISTANCE = 96;
/** Quantisation of the settle value, so a slow scroll does not push a new style
 * for every pixel. */
export const CHROME_SETTLE_STEPS = 24;

export interface ChromeScrollState {
  /** True while the chrome should be minimised. */
  collapsed: boolean;
  /** Travel accumulated in the current direction. */
  travel: number;
  lastOffset: number;
  /** The first event only establishes a baseline. */
  primed: boolean;
}

export function initialChromeScrollState(): ChromeScrollState {
  return { collapsed: false, travel: 0, lastOffset: 0, primed: false };
}

/**
 * Material settle value, 0 at the top of a screen and 1 once content has
 * scrolled under the chrome.
 */
export function settleValueFor(offset: number): number {
  const raw = Math.max(0, offset) / CHROME_SETTLE_DISTANCE;
  return Math.round(Math.min(1, raw) * CHROME_SETTLE_STEPS) / CHROME_SETTLE_STEPS;
}

/**
 * One scroll sample.
 *
 * Direction is measured by accumulated travel, not by per-event deltas: a
 * trackpad flick emits dozens of 1px events with brief reversals, and a
 * per-event rule would make the bar flap. Travel is discarded at the top of the
 * page, so rubber-band bounce cannot hide the chrome.
 */
export function reduceChromeScroll(
  state: ChromeScrollState,
  offset: number,
): ChromeScrollState {
  if (!state.primed) {
    return { ...state, primed: true, lastOffset: offset };
  }
  const delta = offset - state.lastOffset;
  const next = { ...state, lastOffset: offset };

  if (offset <= CHROME_TOP_ZONE) {
    return { ...next, travel: 0, collapsed: false };
  }
  if (Math.abs(delta) < CHROME_DEADZONE) return next;

  if (delta > 0) {
    const travel = Math.max(state.travel, 0) + delta;
    return {
      ...next,
      travel,
      collapsed: travel >= CHROME_DOWN_TO_COLLAPSE ? true : state.collapsed,
    };
  }

  const travel = Math.min(state.travel, 0) + delta;
  return {
    ...next,
    travel,
    collapsed: travel <= -CHROME_UP_TO_RESTORE ? false : state.collapsed,
  };
}
