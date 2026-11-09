import type { MessageKey } from '@clinic/core';
import { BookingRequestSchema, LIMITS } from '@clinic/core';
import { isDataError } from '@clinic/data';
import * as Haptics from 'expo-haptics';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { ClinicBadge } from '@/components/ClinicBadge';
import { ActionBar, Screen } from '@/components/layout/Screen';
import { AppText, Button, Field, Notice } from '@/components/ui';
import { useData } from '@/data/RepositoriesProvider';
import { WizardHeader } from '@/features/booking/components/WizardHeader';
import { useBooking } from '@/features/booking/store';
import { ROUTES, stepsFor } from '@/features/booking/steps';
import { useBookingContext } from '@/features/booking/useBookingContext';
import { useFormat } from '@/hooks/useFormat';
import { useI18n } from '@/i18n/I18nProvider';
import { colors, radius, spacing } from '@/theme';

type FieldErrors = Partial<Record<'patientName' | 'patientPhone', MessageKey>>;

export default function DetailsScreen() {
  const { t } = useI18n();
  const f = useFormat();
  const { repos } = useData();
  const { draft, clinic, service, doctor, durationMin } = useBookingContext();
  const { setDetails, completed } = useBooking.getState();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<MessageKey | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (
    !draft.clinicId ||
    !draft.serviceId ||
    draft.startMin == null ||
    !draft.date ||
    !draft.doctorId
  ) {
    return <Redirect href="/book" />;
  }
  if (!clinic || !service || !doctor || !durationMin) return null;

  const submit = async () => {
    const request = {
      clinicId: draft.clinicId!,
      serviceId: draft.serviceId!,
      doctorId: draft.doctorId!,
      date: draft.date!,
      startMin: draft.startMin!,
      patientName: draft.patientName,
      patientPhone: draft.patientPhone,
      intake: draft.intake,
      note: draft.note,
    };
    const parsed = BookingRequestSchema.safeParse(request);
    if (!parsed.success) {
      const next: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        if (issue.path[0] === 'patientName') next.patientName = 'errorName';
        if (issue.path[0] === 'patientPhone') next.patientPhone = 'errorPhone';
      }
      setErrors(next);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => undefined);
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      const appointment = await repos.booking.create(request);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
      completed(appointment.id);
      router.dismissTo('/');
      router.push(ROUTES.success);
    } catch (e) {
      const slotGone = isDataError(e) && e.code === 'slot_unavailable';
      setSubmitError(slotGone ? 'errorSlotTaken' : 'errorGeneric');
      if (slotGone) {
        useBooking.getState().selectDate(draft.date!);
        router.back();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const rows: [string, string][] = [
    [t('doctor'), f.l(doctor.name)],
    [t('date'), f.date(draft.date)],
    [t('time'), `${f.time(draft.startMin)} – ${f.time(draft.startMin + durationMin)}`],
    [t('price'), f.l(service.price)],
  ];

  return (
    <Screen
      header={<WizardHeader step="details" steps={stepsFor(service.intake)} />}
      footer={
        <ActionBar>
          <Button
            variant="gold"
            label={t('confirmBooking')}
            loading={submitting}
            onPress={submit}
          />
          <AppText variant="micro" color={colors.muted} align="center">
            {t('confirmNote')}
          </AppText>
        </ActionBar>
      }>
      <View style={styles.summary}>
        <View style={styles.summaryHead}>
          <ClinicBadge clinic={clinic} size={44} />
          <View style={styles.flex}>
            <AppText variant="heading">{f.l(service.name)}</AppText>
            <AppText variant="caption" color={colors.muted}>
              {f.l(clinic.name)}
            </AppText>
          </View>
        </View>
        <View style={styles.rows}>
          {rows.map(([k, v]) => (
            <View key={k} style={styles.kv}>
              <AppText variant="caption" color={colors.muted}>
                {k}
              </AppText>
              <AppText variant="label" weight="medium" numeric style={styles.flexEnd}>
                {v}
              </AppText>
            </View>
          ))}
        </View>
      </View>

      {submitError ? (
        <View style={styles.error}>
          <Notice tone="danger" message={t(submitError)} />
        </View>
      ) : null}

      <Field label={t('fullName')}>
        <TextInput
          value={draft.patientName}
          onChangeText={(patientName) => {
            setDetails({ patientName });
            setErrors((e) => ({ ...e, patientName: undefined }));
          }}
          placeholder={t('namePlaceholder')}
          placeholderTextColor={colors.muted}
          autoComplete="name"
          textContentType="name"
          maxLength={LIMITS.NAME_MAX}
          style={[styles.input, errors.patientName && styles.inputError]}
        />
        {errors.patientName ? (
          <AppText variant="micro" color={colors.danger}>
            {t(errors.patientName)}
          </AppText>
        ) : null}
      </Field>
      <Field label={t('mobile')}>
        <TextInput
          value={draft.patientPhone}
          onChangeText={(patientPhone) => {
            setDetails({ patientPhone });
            setErrors((e) => ({ ...e, patientPhone: undefined }));
          }}
          placeholder="050-000-0000"
          placeholderTextColor={colors.muted}
          keyboardType="phone-pad"
          autoComplete="tel"
          textContentType="telephoneNumber"
          maxLength={16}
          style={[styles.input, errors.patientPhone && styles.inputError]}
        />
        {errors.patientPhone ? (
          <AppText variant="micro" color={colors.danger}>
            {t(errors.patientPhone)}
          </AppText>
        ) : null}
      </Field>
      <Field label={t('noteForDoctor')} hint={t('optional')}>
        <TextInput
          value={draft.note}
          onChangeText={(note) => setDetails({ note })}
          placeholder={t('notePlaceholder')}
          placeholderTextColor={colors.muted}
          multiline
          maxLength={LIMITS.NOTE_MAX}
          style={[styles.input, styles.multiline]}
        />
      </Field>
    </Screen>
  );
}

const styles = StyleSheet.create({
  summary: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    overflow: 'hidden',
    marginBottom: spacing.xl,
  },
  summaryHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderBottomColor: colors.goldLight,
  },
  rows: { padding: spacing.lg, gap: spacing.sm },
  kv: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
  flex: { flex: 1 },
  flexEnd: { flexShrink: 1, textAlign: 'right' },
  error: { marginBottom: spacing.lg },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: 15,
    color: colors.ink,
    textAlign: 'auto',
  },
  inputError: { borderColor: colors.danger },
  multiline: { minHeight: 72, textAlignVertical: 'top' },
});
