import { withAlpha } from '../utils/color';

/**
 * Elevation scale.
 *
 * Two representations per level: React Native shadow props for iOS/Android and
 * a CSS `box-shadow` string used on web. On pure black, elevation is carried by
 * a deep ambient shadow plus a hairline border, never by a lighter card fill.
 */
export type ElevationKey = 'none' | 'low' | 'medium' | 'high' | 'floating';

export type ElevationLevel = {
  shadowColor: string;
  shadowOpacity: number;
  shadowRadius: number;
  shadowOffsetY: number;
  /** Android elevation. */
  androidElevation: number;
  /** CSS box-shadow string (web). */
  boxShadow: string;
};

export type Elevations = Record<ElevationKey, ElevationLevel>;

function level(
  shadowColor: string,
  shadowOpacity: number,
  shadowRadius: number,
  shadowOffsetY: number,
  androidElevation: number,
): ElevationLevel {
  return {
    shadowColor,
    shadowOpacity,
    shadowRadius,
    shadowOffsetY,
    androidElevation,
    boxShadow: `0px ${shadowOffsetY}px ${shadowRadius}px ${withAlpha(shadowColor, shadowOpacity)}`,
  };
}

export const darkElevations: Elevations = {
  none: level('#000000', 0, 0, 0, 0),
  low: level('#000000', 0.34, 10, 3, 1),
  medium: level('#000000', 0.44, 22, 8, 3),
  high: level('#000000', 0.54, 34, 14, 6),
  floating: level('#000000', 0.62, 48, 20, 10),
};

/** Dark-only product: the "light" export is the same elevation set. */
export const lightElevations: Elevations = darkElevations;

/** Merge an elevation level into a React Native style object. */
export function elevationStyle(value: ElevationLevel) {
  return {
    shadowColor: value.shadowColor,
    shadowOpacity: value.shadowOpacity,
    shadowRadius: value.shadowRadius,
    shadowOffset: { width: 0, height: value.shadowOffsetY },
    elevation: value.androidElevation,
  };
}
