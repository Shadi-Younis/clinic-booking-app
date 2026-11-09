import { findClinic, findService } from '@clinic/core';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ClinicBadge } from '@/components/ClinicBadge';
import { Icon } from '@/components/icons/Icon';
import { ActionBar, Screen } from '@/components/layout/Screen';
import { AppText, Button, StatusPill } from '@/components/ui';
import { useData } from '@/data/RepositoriesProvider';
import { useBooking } from '@/features/booking/store';
import { useMyVisits } from '@/hooks/useClinicData';
import { useFormat } from '@/hooks/useFormat';
import { useI18n } from '@/i18n/I18nProvider';
import { colors, radius, spacing } from '@/theme';

export default function SuccessScreen() {
  const { t } = useI18n();
  const f = useFormat();
  const { catalog } = useData();
  const id = useBooking((s) => s.lastBookingId);
  const { upcoming } = useMyVisits();
  const appt = upcoming.find((a) => a.id === id);
  const clinic = appt ? findClinic(catalog, appt.clinicId) : undefined;
  const service = clinic && appt ? findService(clinic, appt.serviceId) : undefined;
  const doctor = clinic?.doctors.find((d) => d.id === appt?.doctorId);

  return (
    <Screen
      footer={
        <ActionBar>
          <Button label={t('navVisits')} onPress={() => router.replace('/visits')} />
          <Button variant="ghost" label={t('backHome')} onPress={() => router.replace('/')} />
        </ActionBar>
      }>
      <View style={styles.top}>
        <View style={styles.ring}>
          <Icon name="check" size={38} color={colors.gold} />
        </View>
        <AppText variant="title" align="center" accessibilityRole="header">
          {t('booked')}
        </AppText>
        <AppText variant="body" color={colors.muted} align="center">
          {appt?.status === 'confirmed' ? t('bookedConfirmed') : t('bookedPending')}
        </AppText>
      </View>
      {appt && clinic && service ? (
        <View style={styles.card}>
          <View style={styles.head}>
            <ClinicBadge clinic={clinic} size={44} />
            <View style={styles.flex}>
              <AppText variant="heading">{f.l(service.name)}</AppText>
              {doctor ? (
                <AppText variant="caption" color={colors.muted}>
                  {f.l(doctor.name)}
                </AppText>
              ) : null}
            </View>
            <StatusPill status={appt.status} />
          </View>
          {[
            [t('bookingCode'), appt.code],
            [t('day'), f.date(appt.date)],
            [t('time'), f.time(appt.startMin)],
            [t('address'), f.l(catalog.brand.address)],
          ].map(([k, v]) => (
            <View key={k} style={styles.kv}>
              <AppText variant="caption" color={colors.muted}>
                {k}
              </AppText>
              <AppText variant="label" weight="medium" numeric>
                {v}
              </AppText>
            </View>
          ))}
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingTop: spacing.xxxl,
    paddingBottom: spacing.xl,
  },
  ring: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 1,
    borderColor: colors.goldLight,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
    outlineColor: colors.goldSoft,
    outlineWidth: 8,
    outlineStyle: 'solid',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingBottom: spacing.md,
    marginBottom: spacing.xs,
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderBottomColor: colors.goldLight,
  },
  flex: { flex: 1 },
  kv: { flexDirection: 'row', justifyContent: 'space-between' },
});
