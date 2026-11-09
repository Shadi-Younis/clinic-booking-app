import { findClinic, findService } from '@clinic/core';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { BottomNav } from '@/components/BottomNav';
import { Icon } from '@/components/icons/Icon';
import { Screen } from '@/components/layout/Screen';
import { AppText, Card } from '@/components/ui';
import { useData } from '@/data/RepositoriesProvider';
import { useBooking } from '@/features/booking/store';
import { ROUTES } from '@/features/booking/steps';
import { ClinicCard } from '@/features/home/ClinicCard';
import { HomeHero } from '@/features/home/HomeHero';
import { InfoGrid } from '@/features/home/InfoGrid';
import { useActiveClinics, useMyVisits, useSettings } from '@/hooks/useClinicData';
import { useNearestSlots } from '@/hooks/useNearestSlots';
import { useI18n } from '@/i18n/I18nProvider';
import { colors, radius, spacing, tint } from '@/theme';

const URGENT = { clinicId: 'dental', serviceId: 'pain' } as const;

export default function HomeScreen() {
  const { t } = useI18n();
  const { catalog } = useData();
  const { data: settings } = useSettings();
  const clinics = useActiveClinics();
  const nearest = useNearestSlots(clinics, 30);
  const { upcoming, past } = useMyVisits();
  const start = useBooking((s) => s.start);

  const lastName = (upcoming[0] ?? past[0])?.patient.name;
  const firstName = lastName ? (lastName.split(' ')[0] ?? null) : null;

  const urgentClinic = findClinic(catalog, URGENT.clinicId);
  const urgentService = urgentClinic ? findService(urgentClinic, URGENT.serviceId) : undefined;
  const urgentEnabled =
    !!urgentClinic &&
    !!urgentService &&
    !!settings &&
    clinics.some((c) => c.id === URGENT.clinicId) &&
    settings.clinics[URGENT.clinicId]?.services[URGENT.serviceId]?.enabled !== false;

  const book = (clinicId?: string) => {
    start({ clinicId, name: lastName, phone: (upcoming[0] ?? past[0])?.patient.phone });
    router.push(clinicId ? ROUTES.service(clinicId) : ROUTES.clinic);
  };

  return (
    <Screen padded={false} footer={<BottomNav />}>
      <HomeHero patientFirstName={firstName} nextVisit={upcoming[0]} onBook={() => book()} />

      <View style={styles.section}>
        <View style={styles.sectionHead}>
          <AppText variant="heading" accessibilityRole="header">
            {t('clinicsTitle')}
          </AppText>
          <AppText variant="caption" color={colors.muted}>
            {t('clinicsCount', { n: clinics.length })}
          </AppText>
        </View>
        {clinics.map((c) => (
          <ClinicCard
            key={c.id}
            clinic={c}
            nearest={nearest.get(c.id)}
            onPress={() => book(c.id)}
          />
        ))}
      </View>

      {urgentEnabled ? (
        <View style={styles.section}>
          <Card
            onPress={() => {
              start({
                clinicId: URGENT.clinicId,
                serviceId: URGENT.serviceId,
                intakeKind: urgentService.intake,
                name: lastName,
              });
              router.push(ROUTES.intake);
            }}
            style={styles.urgent}>
            <View style={styles.urgentRow}>
              <View style={styles.urgentIcon}>
                <Icon name="bolt" color={colors.danger} />
              </View>
              <View style={styles.flex}>
                <AppText variant="label">{t('urgentTitle')}</AppText>
                <AppText variant="caption" color={colors.muted}>
                  {t('urgentSubtitle')}
                </AppText>
              </View>
            </View>
          </Card>
        </View>
      ) : null}

      <View style={styles.section}>
        <InfoGrid />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  urgent: { borderColor: tint(colors.danger, 0.3), padding: spacing.md + 1 },
  urgentRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  urgentIcon: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    backgroundColor: tint(colors.danger, 0.1),
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: { flex: 1 },
});
