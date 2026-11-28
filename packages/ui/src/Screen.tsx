import { useTheme } from '@lavender/design-system';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useBreakpoint } from './hooks/useBreakpoint';
import { useChromeScrollSource } from './motion/ChromeScroll';
import { Text } from './Text';

export interface ScreenProps {
  eyebrow?: string;
  /** Page title. Omit when the screen supplies its own `header`. */
  title?: string;
  subtitle?: string;
  /** Buttons rendered under the title block. */
  actions?: ReactNode;
  /** Trailing element in the title row (for example a compact search field). */
  headerAccessory?: ReactNode;
  /** Replaces the default title row entirely (Home uses this for search). */
  header?: ReactNode;
  children: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
}

/**
 * Shared screen frame: responsive gutters, a centered content column and enough
 * bottom padding to clear the floating tab bar and mini player.
 */
export function Screen({
  eyebrow,
  title,
  subtitle,
  actions,
  headerAccessory,
  header,
  children,
  contentStyle,
}: ScreenProps) {
  const theme = useTheme();
  const breakpoint = useBreakpoint();
  const isCompact = breakpoint === 'compact';
  const gutter = theme.layout.gutter[breakpoint];
  // The only vertical scroll container a screen has. It feeds the shell's
  // chrome collapse; horizontal rails below keep their own handlers.
  const chromeScroll = useChromeScrollSource();

  return (
    <ScrollView
      {...chromeScroll}
      style={styles.fill}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[
        {
          width: '100%',
          alignSelf: 'center',
          maxWidth: theme.layout.contentMaxWidth + gutter * 2,
          paddingHorizontal: gutter,
          paddingTop: isCompact ? 4 : 28,
          paddingBottom: isCompact ? 210 : 140,
          gap: isCompact ? 24 : 32,
        },
        contentStyle,
      ]}>
      {header ?? (
        <View style={styles.titleRow}>
          <View style={styles.titleText}>
            {eyebrow ? (
              <Text variant="label" tone="accent">
                {eyebrow}
              </Text>
            ) : null}
            {title ? (
              <Text variant={isCompact ? 'largeHeading' : 'display'}>{title}</Text>
            ) : null}
            {subtitle ? (
              <Text variant="callout" tone="secondary" style={{ maxWidth: 560 }}>
                {subtitle}
              </Text>
            ) : null}
            {actions ? <View style={styles.actions}>{actions}</View> : null}
          </View>
          {headerAccessory ? <View style={styles.accessory}>{headerAccessory}</View> : null}
        </View>
      )}

      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
  },
  titleText: {
    flex: 1,
    minWidth: 0,
    gap: 6,
  },
  accessory: {
    flexShrink: 0,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 8,
  },
});
