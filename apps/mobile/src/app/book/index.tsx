import { router } from 'expo-router';

import { Screen } from '@/components/layout/Screen';
import { AppText } from '@/components/ui';
import { useBooking } from '@/features/booking/store';
import { ROUTES, stepsFor } from '@/features/booking/steps';
import { WizardHeader } from '@/features/booking/components/WizardHeader';
import { ClinicCard } from '@/features/home/ClinicCard';
import { useActiveClinics } from '@/hooks/useClinicData';
import { useI18n } from '@/i18n/I18nProvider';
import { colors, spacing } from '@/theme';

export default function ChooseClinicScreen() {
  const { t } = useI18n();
  const clinics = useActiveClinics();
  const selectClinic = useBooking((s) => s.selectClinic);

  return (
    <Screen header={<WizardHeader step="clinic" steps={stepsFor(null)} />}>
      <AppText variant="body" color={colors.muted} style={{ marginBottom: spacing.lg }}>
        {t('clinicLead')}
      </AppText>
      {clinics.map((clinic) => (
        <ClinicCard
          key={clinic.id}
          clinic={clinic}
          meta={
            clinic.doctors.length === 1
              ? t('oneDoctor')
              : t('doctorsCount', { n: clinic.doctors.length })
          }
          onPress={() => {
            selectClinic(clinic.id);
            router.push(ROUTES.service(clinic.id));
          }}
        />
      ))}
    </Screen>
  );
}
