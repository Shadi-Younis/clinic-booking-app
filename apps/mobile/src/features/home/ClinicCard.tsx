import type { Clinic, NearestSlot } from '@clinic/core';
import { StyleSheet, View } from 'react-native';

import { accentOf, ClinicBadge } from '@/components/ClinicBadge';
import { Icon } from '@/components/icons/Icon';
import { AppText, Card } from '@/components/ui';
import { useFormat } from '@/hooks/useFormat';
import { useI18n } from '@/i18n/I18nProvider';
import { colors, spacing } from '@/theme';

export function ClinicCard({
  clinic,
  nearest,
  onPress,
  meta,
}: {
  clinic: Clinic;
  nearest?: NearestSlot | null;
  onPress: () => void;
  meta?: string;
}) {
  const { t } = useI18n();
  const f = useFormat();
  const accent = accentOf(clinic);
  const line =
    meta ??
    (nearest === undefined
      ? ''
      : nearest
        ? t('nextAvailable', { when: `${f.day(nearest.date)} ${f.time(nearest.startMin)}` })
        : t('noOpenings'));
  return (
    <Card
      accent={accent}
      onPress={onPress}
      accessibilityLabel={f.l(clinic.name)}
      style={styles.card}>
      <View style={styles.row}>
        <ClinicBadge clinic={clinic} size={52} />
        <View style={styles.body}>
          <AppText variant="heading">{f.l(clinic.name)}</AppText>
          <AppText variant="caption" color={colors.muted}>
            {f.l(clinic.description)}
          </AppText>
          {line ? (
            <View style={styles.meta}>
              <View style={[styles.dot, { backgroundColor: accent }]} />
              <AppText variant="micro" color={accent} numeric>
                {line}
              </AppText>
            </View>
          ) : null}
        </View>
        <Icon name="forward" color={colors.gold} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.sm + 2, padding: spacing.md + 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md + 2 },
  body: { flex: 1, gap: 2 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  dot: { width: 6, height: 6, borderRadius: 3 },
});
