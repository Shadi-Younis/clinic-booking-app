import type { IntakeKind, IntakeOfKind } from '@clinic/core';
import { isIntakeComplete } from '@clinic/core';
import { Redirect, router } from 'expo-router';
import type { ComponentType } from 'react';

import { ActionBar, Screen } from '@/components/layout/Screen';
import { AppText, Button } from '@/components/ui';
import { WizardHeader } from '@/features/booking/components/WizardHeader';
import { INTAKE_FORMS } from '@/features/booking/intake/registry';
import type { IntakeFormProps } from '@/features/booking/intake/types';
import { useBooking } from '@/features/booking/store';
import { ROUTES, stepsFor } from '@/features/booking/steps';
import { useBookingContext } from '@/features/booking/useBookingContext';
import { useI18n } from '@/i18n/I18nProvider';
import { colors } from '@/theme';

export default function IntakeScreen() {
  const { t } = useI18n();
  const { service, draft } = useBookingContext();
  const setIntake = useBooking((s) => s.setIntake);

  if (!draft.clinicId) return <Redirect href="/book" />;
  if (!service) return null;

  // The registry guarantees the form matches the service's intake kind.
  const Form = INTAKE_FORMS[service.intake] as ComponentType<IntakeFormProps<IntakeKind>> | null;
  const complete = isIntakeComplete(draft.intake);

  return (
    <Screen
      header={<WizardHeader step="intake" steps={stepsFor(service.intake)} />}
      footer={
        <ActionBar>
          <Button
            label={t('continueToTimes')}
            disabled={!complete}
            onPress={() => router.push(ROUTES.time)}
          />
          {!complete ? (
            <AppText variant="micro" color={colors.muted} align="center">
              {t('answerSafety')}
            </AppText>
          ) : null}
        </ActionBar>
      }>
      {Form && draft.intake.kind === service.intake ? (
        <Form value={draft.intake as IntakeOfKind<IntakeKind>} onChange={setIntake} />
      ) : null}
    </Screen>
  );
}
