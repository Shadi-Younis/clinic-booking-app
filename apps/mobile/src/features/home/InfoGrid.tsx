import { weekdayName } from '@clinic/core';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { useData } from '@/data/RepositoriesProvider';
import { useSettings } from '@/hooks/useClinicData';
import { useFormat } from '@/hooks/useFormat';
import { useI18n } from '@/i18n/I18nProvider';
import { colors, radius, spacing } from '@/theme';

export function InfoGrid() {
  const { t, locale } = useI18n();
  const f = useFormat();
  const { catalog } = useData();
  const { data: settings } = useSettings();
  if (!settings) return null;
  const closed = settings.closedWeekdays
    .map((d) => weekdayName(d, locale))
    .join(locale === 'ar' ? '، ' : ', ');
  const items = [
    [t('openingHours'), `${f.time(settings.openMin)} – ${f.time(settings.closeMin)}`],
    [t('closedOn'), closed || t('none')],
    [t('phone'), catalog.brand.phone],
    [t('address'), f.l(catalog.brand.address)],
  ] as const;
  return (
    <View style={styles.grid}>
      {items.map(([label, value]) => (
        <View key={label} style={styles.cell}>
          <AppText variant="micro" color={colors.muted}>
            {label}
          </AppText>
          <AppText variant="label" numeric>
            {value}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm + 2 },
  cell: {
    flexBasis: '47%',
    flexGrow: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.sm + 1,
    padding: spacing.md,
    gap: 2,
  },
});
