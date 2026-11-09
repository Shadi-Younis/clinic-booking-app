import { addDays, isUrgent, nearestSlot, SCHEDULING } from '@clinic/core';
import { availabilityKey } from '@clinic/data';
import { Redirect, router } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icons/Icon';
import { ActionBar, Screen } from '@/components/layout/Screen';
import { AppText, Button } from '@/components/ui';
import { SlotPicker } from '@/features/booking/components/SlotPicker';
import { WizardHeader } from '@/features/booking/components/WizardHeader';
import { useBooking } from '@/features/booking/store';
import { ROUTES, stepsFor } from '@/features/booking/steps';
import { useBookingContext } from '@/features/booking/useBookingContext';
import { useAvailability } from '@/hooks/useClinicData';
import { useClinicNow } from '@/hooks/useClinicNow';
import { useFormat } from '@/hooks/useFormat';
import { useI18n } from '@/i18n/I18nProvider';
import { colors, radius, spacing } from '@/theme';

export default function TimeScreen() {
  const { t } = useI18n();
  const f = useFormat();
  const now = useClinicNow();
  const { draft, clinic, service, settings, durationMin } = useBookingContext();
  const { selectDoctor, selectDate, selectSlot } = useBooking.getState();
  const doctorIds = useMemo(() => clinic?.doctors.map((d) => d.id) ?? [], [clinic]);
  const { data: busy } = useAvailability(
    doctorIds,
    now.date,
    addDays(now.date, SCHEDULING.NEAREST_SEARCH_DAYS),
  );

  const nearest = useMemo(
    () =>
      busy && settings && durationMin
        ? nearestSlot({
            doctorIds,
            durationMin,
            settings,
            now,
            busyFor: (d, date) => busy.get(availabilityKey(d, date)) ?? [],
          })
        : null,
    [busy, settings, durationMin, doctorIds, now],
  );

  // Sensible defaults: first doctor, and the day of the nearest opening.
  useEffect(() => {
    if (!clinic) return;
    if (!draft.doctorId) selectDoctor(nearest?.doctorId ?? clinic.doctors[0]!.id);
    if (!draft.date && nearest) selectDate(nearest.date);
  }, [clinic, nearest, draft.doctorId, draft.date, selectDoctor, selectDate]);

  if (!draft.clinicId || !draft.serviceId) return <Redirect href="/book" />;
  if (!clinic || !service || !settings || !durationMin) return null;

  const priority = service.priority || isUrgent(draft.intake);
  const nearestSelected =
    !!nearest &&
    nearest.date === draft.date &&
    nearest.startMin === draft.startMin &&
    nearest.doctorId === draft.doctorId;

  return (
    <Screen
      header={<WizardHeader step="time" steps={stepsFor(service.intake)} />}
      footer={
        <ActionBar>
          <Button
            label={
              draft.startMin != null && draft.date
                ? `${t('continue')} · ${f.day(draft.date)} ${f.time(draft.startMin)}`
                : t('pickTime')
            }
            disabled={draft.startMin == null}
            onPress={() => router.push(ROUTES.details)}
          />
        </ActionBar>
      }>
      {!busy ? (
        <ActivityIndicator color={colors.gold} style={{ marginTop: spacing.xxxl }} />
      ) : (
        <>
          {nearest ? (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: nearestSelected }}
              onPress={() => selectSlot(nearest)}
              style={[styles.nearest, nearestSelected && styles.nearestOn]}>
              <View style={styles.bolt}>
                <Icon name="bolt" color={colors.onPrimary} />
              </View>
              <View style={styles.flex}>
                <AppText variant="label">
                  {priority ? t('nearestForYou') : t('nearestAvailable')}
                </AppText>
                <AppText variant="caption" color={colors.muted} numeric>
                  {f.day(nearest.date)} · {f.time(nearest.startMin)} ·{' '}
                  {f.l(clinic.doctors.find((d) => d.id === nearest.doctorId)!.name)}
                </AppText>
              </View>
              <Icon name={nearestSelected ? 'check' : 'forward'} color={colors.gold} />
            </Pressable>
          ) : null}
          {draft.doctorId && draft.date ? (
            <SlotPicker
              clinic={clinic}
              settings={settings}
              durationMin={durationMin}
              busy={busy}
              now={now}
              doctorId={draft.doctorId}
              date={draft.date}
              startMin={draft.startMin}
              onDoctor={selectDoctor}
              onDate={selectDate}
              onSlot={(startMin) =>
                selectSlot({ doctorId: draft.doctorId!, date: draft.date!, startMin })
              }
            />
          ) : null}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  nearest: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md + 1,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.goldLight,
    backgroundColor: colors.goldSoft,
    marginBottom: spacing.xl,
  },
  nearestOn: { borderColor: colors.gold, borderWidth: 1.5 },
  bolt: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    backgroundColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: { flex: 1 },
});
