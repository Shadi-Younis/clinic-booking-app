import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/theme';

import { AppText } from './AppText';

/** Labelled form section with an optional hint next to the label. */
export function Field({
  label,
  hint,
  children,
}: PropsWithChildren<{ label: string; hint?: string }>) {
  return (
    <View style={styles.field}>
      <AppText variant="label" style={styles.label}>
        {label}
        {hint ? (
          <AppText variant="caption" color={colors.muted}>
            {'  '}
            {hint}
          </AppText>
        ) : null}
      </AppText>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.sm, marginBottom: spacing.xl },
  label: { marginBottom: 0 },
});
