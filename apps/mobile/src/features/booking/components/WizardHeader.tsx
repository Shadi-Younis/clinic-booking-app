import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText, IconButton } from '@/components/ui';
import { useI18n } from '@/i18n/I18nProvider';
import { colors, radius, spacing } from '@/theme';

import type { BookingStep } from '../steps';
import { STEP_TITLE } from '../steps';

export function WizardHeader({
  step,
  steps,
}: {
  step: BookingStep;
  steps: readonly BookingStep[];
}) {
  const { t } = useI18n();
  const index = steps.indexOf(step);
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <IconButton
          icon="back"
          label={t('back')}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        />
        <AppText variant="heading" style={styles.title} accessibilityRole="header">
          {t(STEP_TITLE[step])}
        </AppText>
        <AppText variant="caption" color={colors.muted} numeric>
          {t('stepOf', { current: index + 1, total: steps.length })}
        </AppText>
      </View>
      <View
        style={styles.progress}
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 1, max: steps.length, now: index + 1 }}>
        {steps.map((s, i) => (
          <View key={s} style={[styles.segment, i <= index && styles.segmentOn]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  title: { flex: 1 },
  progress: { flexDirection: 'row', gap: spacing.xs, marginTop: spacing.md },
  segment: { flex: 1, height: 3, borderRadius: radius.pill, backgroundColor: colors.line },
  segmentOn: { backgroundColor: colors.gold },
});
