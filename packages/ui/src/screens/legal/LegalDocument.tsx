import { useTheme } from '@lavender/design-system';
import { View } from 'react-native';

import { Screen } from '../../Screen';
import { Surface } from '../../Surface';
import { Text } from '../../Text';

export interface LegalSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface LegalDocumentProps {
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}

/**
 * A long-form legal page.
 *
 * It reuses the app's reading column and glass surfaces rather than shipping a
 * separate document template, so Terms and Privacy look like Lavender instead
 * of a pasted web page. Paragraph text is body copy at the standard reading
 * measure; nothing here is decorative.
 */
export function LegalDocument({ title, updated, intro, sections }: LegalDocumentProps) {
  const theme = useTheme();

  return (
    <Screen
      title={title}
      subtitle={`Last updated ${updated}`}
      contentStyle={{ gap: theme.spacing.lg }}>
      <Surface bordered padding="lg" style={{ gap: theme.spacing.sm }}>
        <Text variant="secondary" tone="secondary">
          {intro}
        </Text>
      </Surface>

      {sections.map((section) => (
        <View key={section.heading} style={{ gap: theme.spacing.sm }}>
          <Text variant="headline">{section.heading}</Text>
          {section.paragraphs.map((paragraph) => (
            <Text key={paragraph} variant="secondary" tone="secondary">
              {paragraph}
            </Text>
          ))}
          {section.bullets?.map((bullet) => (
            <View key={bullet} style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
              <Text variant="secondary" tone="tertiary">
                •
              </Text>
              <Text variant="secondary" tone="secondary" style={{ flex: 1 }}>
                {bullet}
              </Text>
            </View>
          ))}
        </View>
      ))}
    </Screen>
  );
}
