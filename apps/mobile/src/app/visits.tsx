import type { Appointment } from '@clinic/core';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { BottomNav } from '@/components/BottomNav';
import { Icon } from '@/components/icons/Icon';
import { Screen } from '@/components/layout/Screen';
import { AppText, Button, ConfirmSheet, Notice } from '@/components/ui';
import { useData } from '@/data/RepositoriesProvider';
import { useBooking } from '@/features/booking/store';
import { ROUTES } from '@/features/booking/steps';
import { VisitCard } from '@/features/visits/VisitCard';
import { useMyVisits } from '@/hooks/useClinicData';
import { useFormat } from '@/hooks/useFormat';
import { useI18n } from '@/i18n/I18nProvider';
import { colors, spacing } from '@/theme';

export default function VisitsScreen() {
  const { t } = useI18n();
  const f = useFormat();
  const { repos, catalog } = useData();
  const { upcoming, past, loading } = useMyVisits();
  const start = useBooking((s) => s.start);
  const [toCancel, setToCancel] = useState<Appointment | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const book = () => {
    start();
    router.push(ROUTES.clinic);
  };

  const confirmCancel = async () => {
    if (!toCancel) return;
    setBusy(true);
    try {
      await repos.booking.cancel(toCancel.id);
      setMessage(t('cancelled'));
    } catch {
      setMessage(t('errorGeneric'));
    } finally {
      setBusy(false);
      setToCancel(null);
    }
  };

  const service = toCancel
    ? catalog.clinics
        .find((c) => c.id === toCancel.clinicId)
        ?.services.find((s) => s.id === toCancel.serviceId)
    : undefined;

  return (
    <Screen footer={<BottomNav />}>
      <View style={styles.head}>
        <AppText variant="title" accessibilityRole="header">
          {t('navVisits')}
        </AppText>
        <Button
          size="sm"
          variant="gold"
          label={t('newBooking')}
          icon={<Icon name="plus" size={16} color={colors.onPrimary} />}
          onPress={book}
        />
      </View>

      {message ? (
        <View style={styles.message}>
          <Notice tone="info" message={message} />
        </View>
      ) : null}

      {loading ? (
        <ActivityIndicator color={colors.gold} style={{ marginTop: spacing.xxxl }} />
      ) : upcoming.length === 0 ? (
        <View style={styles.empty}>
          <Icon name="calendar" size={32} color={colors.gold} />
          <AppText variant="body" color={colors.muted}>
            {t('noUpcoming')}
          </AppText>
          <Button label={t('navBook')} onPress={book} />
        </View>
      ) : (
        upcoming.map((a) => <VisitCard key={a.id} appointment={a} onCancel={setToCancel} />)
      )}

      {past.length ? (
        <>
          <AppText variant="label" color={colors.muted} style={styles.pastTitle}>
            {t('pastVisits')}
          </AppText>
          {past.map((a) => (
            <VisitCard key={a.id} appointment={a} />
          ))}
        </>
      ) : null}

      <ConfirmSheet
        visible={!!toCancel}
        title={t('cancelQuestion')}
        message={
          toCancel && service
            ? `${f.l(service.name)} · ${f.day(toCancel.date)} ${f.time(toCancel.startMin)}. ${t('cancelBody')}`
            : ''
        }
        confirmLabel={t('cancelYes')}
        cancelLabel={t('keepIt')}
        destructive
        busy={busy}
        onConfirm={confirmCancel}
        onClose={() => setToCancel(null)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  message: { marginBottom: spacing.md },
  empty: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xxxl },
  pastTitle: { marginTop: spacing.xl, marginBottom: spacing.md },
});
