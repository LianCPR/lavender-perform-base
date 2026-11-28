import { Image, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import mark from './assets/lavender-mark.png';

export interface BrandMarkProps {
  size?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * The Lavender mark: a glass waveform folded into an L.
 *
 * The artwork is a raster asset so the app icon, the browser favicon and the
 * in-app mark stay the same drawing. It is cropped tight around the glyph and
 * sits on its own near-black tile, so it reads at 24–40 px in the chrome and
 * still holds up when the surface behind it is a lighter glass.
 */
export function BrandMark({ size = 28, style }: BrandMarkProps) {
  return (
    <View
      style={[
        styles.mark,
        { width: size, height: size, borderRadius: size * 0.3 },
        style,
      ]}>
      <Image
        source={mark}
        style={styles.image}
        resizeMode="cover"
        accessibilityIgnoresInvertColors
      />
    </View>
  );
}

const styles = StyleSheet.create({
  mark: {
    overflow: 'hidden',
    backgroundColor: '#08070C',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255, 255, 255, 0.16)',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
