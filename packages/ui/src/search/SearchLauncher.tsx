import { useTheme } from '@lavender/design-system';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { Icon } from '../Icon';
import { Interactive } from '../interaction/Interactive';
import { Text } from '../Text';

export interface SearchLauncherProps {
  onPress: () => void;
  /** Full-width field for phones; a fixed, compact field on larger layouts. */
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * A compact entry point to Search.
 *
 * It looks like a field but behaves like a link: pressing it opens the real
 * Search screen, where the input lives. That keeps Home free of a live input
 * (and its keyboard) while still putting search one tap away.
 */
export function SearchLauncher({ onPress, compact = false, style }: SearchLauncherProps) {
  const theme = useTheme();

  return (
    <Interactive
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Search songs, albums, artists and playlists"
      focusRadius={theme.radius.pill}
      style={[
        { borderRadius: theme.radius.pill, width: compact ? '100%' : 340 },
        style,
      ]}>
      {({ hovered, pressed }) => (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing.sm,
            height: compact ? 42 : 40,
            paddingHorizontal: theme.spacing.md,
            borderRadius: theme.radius.pill,
            borderWidth: theme.border.hairline,
            borderColor: hovered ? theme.colors.borderStrong : theme.colors.border,
            backgroundColor: pressed
              ? theme.colors.surfaceStrong
              : hovered
                ? theme.colors.surfaceMuted
                : theme.colors.surface,
          }}>
          <Icon name="search" size={16} color={theme.colors.textTertiary} />
          <Text
            variant="callout"
            tone="tertiary"
            numberOfLines={1}
            style={{ flex: 1, minWidth: 0 }}>
            Search songs, albums, artists
          </Text>
        </View>
      )}
    </Interactive>
  );
}
