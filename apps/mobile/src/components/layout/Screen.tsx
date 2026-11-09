import type { PropsWithChildren, ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, spacing } from '@/theme';

export interface ScreenProps extends PropsWithChildren {
  /** Rendered above the scroll area (e.g. wizard header). */
  readonly header?: ReactNode;
  /** Pinned to the bottom (primary action or bottom navigation). */
  readonly footer?: ReactNode;
  readonly padded?: boolean;
  readonly background?: string;
}

/** Standard page frame: safe areas, keyboard handling, scroll, pinned footer. */
export function Screen({
  header,
  footer,
  padded = true,
  background = colors.background,
  children,
}: ScreenProps) {
  return (
    <SafeAreaView edges={['top']} style={[styles.root, { backgroundColor: background }]}>
      <KeyboardAvoidingView
        style={styles.root}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {header}
        <ScrollView
          style={styles.root}
          contentContainerStyle={[padded && styles.padded, styles.content]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
        {footer ? (
          <SafeAreaView edges={['bottom']} style={styles.footer}>
            {footer}
          </SafeAreaView>
        ) : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/** Footer wrapper with consistent padding for primary actions. */
export function ActionBar({ children }: PropsWithChildren) {
  return <View style={styles.actionBar}>{children}</View>;
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  padded: { padding: spacing.lg },
  content: { paddingBottom: spacing.xxxl },
  footer: { backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.line },
  actionBar: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    gap: spacing.xs,
  },
});
