import { useTheme } from '@lavender/design-system';
import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { OnlineTrendingSection } from '../online/OnlineTrendingSection';
import { ProviderSuggestions } from '../online/ProviderSuggestions';
import { Screen } from '../Screen';
import { SearchLauncher } from '../search/SearchLauncher';
import { Text } from '../Text';
import { useBreakpoint } from '../hooks/useBreakpoint';

/**
 * Home is the listening surface, not a dashboard.
 *
 * It opens with a playable list drawn live from the open catalogs, then the
 * provider's own discovery rails. Every row here streams real audio — the
 * catalog demo recordings, which had no audio file, are no longer shown.
 */
export function HomeScreen() {
  const theme = useTheme();
  const breakpoint = useBreakpoint();
  const isCompact = breakpoint === 'compact';
  const router = useRouter();

  const header = (
    <View
      style={{
        flexDirection: isCompact ? 'column' : 'row',
        alignItems: isCompact ? 'stretch' : 'center',
        justifyContent: 'space-between',
        gap: theme.spacing.md,
      }}>
      {isCompact ? null : <Text variant="display">Home</Text>}
      <SearchLauncher compact={isCompact} onPress={() => router.navigate('/search')} />
    </View>
  );

  return (
    <Screen header={header}>
      <ProviderSuggestions />
      <OnlineTrendingSection />
    </Screen>
  );
}
