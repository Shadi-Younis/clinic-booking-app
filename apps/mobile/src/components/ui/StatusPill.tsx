import type { AppointmentStatus } from '@clinic/core';
import { STATUS_LABEL } from '@clinic/core';
import { StyleSheet, View } from 'react-native';

import { useI18n } from '@/i18n/I18nProvider';
import { radius, spacing, STATUS_COLOR, tint } from '@/theme';

import { AppText } from './AppText';

export function StatusPill({ status }: { status: AppointmentStatus }) {
  const { t } = useI18n();
  const color = STATUS_COLOR[status];
  return (
    <View style={[styles.pill, { backgroundColor: tint(color, 0.11) }]}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <AppText variant="micro" weight="semibold" color={color}>
        {t(STATUS_LABEL[status])}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.sm + 1,
    paddingVertical: 3,
    borderRadius: radius.pill,
    alignSelf: 'flex-start',
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
});
