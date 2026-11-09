import { PAIN_SCALE, painLevelLabel } from '@clinic/core';
import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { useI18n } from '@/i18n/I18nProvider';
import { colors, radius, spacing } from '@/theme';

export const painColor = (level: number): string =>
  level <= 3 ? colors.success : level <= 6 ? colors.warning : colors.danger;

/** 0–10 segmented scale: big tap targets, works identically in RTL and LTR. */
export function PainScale({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const { t } = useI18n();
  const color = painColor(value);
  const levels = Array.from(
    { length: PAIN_SCALE.MAX - PAIN_SCALE.MIN + 1 },
    (_, i) => i + PAIN_SCALE.MIN,
  );
  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <AppText variant="title" color={color} numeric>
          {value}
          <AppText variant="caption" color={colors.muted}>
            {' / 10'}
          </AppText>
        </AppText>
        <AppText variant="label" color={color}>
          {t(painLevelLabel(value))}
        </AppText>
      </View>
      <View
        style={styles.row}
        accessibilityRole="adjustable"
        accessibilityValue={{ min: 0, max: 10, now: value }}>
        {levels.map((l) => (
          <Pressable
            key={l}
            accessibilityRole="button"
            accessibilityLabel={String(l)}
            hitSlop={{ top: 10, bottom: 10 }}
            onPress={() => {
              Haptics.selectionAsync().catch(() => undefined);
              onChange(l);
            }}
            style={[
              styles.seg,
              {
                backgroundColor: l <= value ? painColor(l) : colors.surfaceAlt,
                borderColor: l <= value ? painColor(l) : colors.line,
              },
            ]}
          />
        ))}
      </View>
      <View style={styles.scale}>
        <AppText variant="micro" color={colors.muted}>
          {t('painNone')}
        </AppText>
        <AppText variant="micro" color={colors.muted}>
          {t('painWorst')}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.lg,
    gap: spacing.md,
  },
  top: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  row: { flexDirection: 'row', gap: 4 },
  seg: { flex: 1, height: 28, borderRadius: 6, borderWidth: 1 },
  scale: { flexDirection: 'row', justifyContent: 'space-between' },
});
