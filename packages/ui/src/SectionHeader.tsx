import { useTheme } from '@lavender/design-system';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';

import { useBreakpoint } from './hooks/useBreakpoint';
import { Icon } from './Icon';
import { Text } from './Text';

export interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onActionPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

/**
 * A quiet editorial section heading: title, optional one-line subtitle and a
 * neutral "See all" link. No decorative accent rule — accent colour belongs to
 * active navigation, Play, progress and favorites, not to section chrome.
 */
export function SectionHeader({
  title,
  subtitle,
  actionLabel,
  onActionPress,
  style,
}: SectionHeaderProps) {
  const theme = useTheme();
  const breakpoint = useBreakpoint();
  const isCompact = breakpoint === 'compact';

  return (
    <View style={[{ gap: 2 }, style]}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: theme.spacing.md }}>
        <View style={{ flex: 1, gap: 2, minWidth: 0 }}>
          <Text variant={isCompact ? 'subheading' : 'sectionHeading'} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text variant="caption" tone="tertiary" numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        {actionLabel && onActionPress ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={actionLabel}
            onPress={onActionPress}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: 2,
              opacity: pressed ? 0.6 : 1,
              paddingVertical: 2,
            })}>
            <Text variant="caption" tone="secondary" style={{ fontWeight: '600' }}>
              {actionLabel}
            </Text>
            <Icon name="chevron-forward" size={13} color={theme.colors.textSecondary} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
