import { activeServices, findClinic, serviceDuration } from '@clinic/core';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { AppText, Card } from '@/components/ui';
import { useData } from '@/data/RepositoriesProvider';
import { WizardHeader } from '@/features/booking/components/WizardHeader';
import { useBooking } from '@/features/booking/store';
import { ROUTES, stepsFor } from '@/features/booking/steps';
import { useSettings } from '@/hooks/useClinicData';
import { useFormat } from '@/hooks/useFormat';
import { useI18n } from '@/i18n/I18nProvider';
import { colors, radius, spacing, tint } from '@/theme';

export default function ChooseServiceScreen() {
  const { clinicId } = useLocalSearchParams<{ clinicId: string }>();
  const { t } = useI18n();
  const f = useFormat();
  const { catalog } = useData();
  const { data: settings } = useSettings();
  const draftClinic = useBooking((s) => s.clinicId);
  const selectClinic = useBooking((s) => s.selectClinic);
  const selectService = useBooking((s) => s.selectService);
  const clinic = clinicId ? findClinic(catalog, clinicId) : undefined;

  // Deep links (/book/dental) start a fresh draft for that clinic.
  useEffect(() => {
    if (clinic && draftClinic !== clinic.id) selectClinic(clinic.id);
  }, [clinic, draftClinic, selectClinic]);

  if (!clinic || !settings)
    return <Screen header={<WizardHeader step="service" steps={stepsFor(null)} />} />;

  return (
    <Screen header={<WizardHeader step="service" steps={stepsFor(null)} />}>
      <AppText variant="body" color={colors.muted} style={styles.lead}>
        {f.l(clinic.name)} · {t('serviceLead')}
      </AppText>
      {activeServices(settings, clinic).map((service) => (
        <Card
          key={service.id}
          accessibilityLabel={f.l(service.name)}
          style={[styles.card, service.priority && styles.priorityCard]}
          onPress={() => {
            selectService(service.id, service.intake);
            router.push(service.intake === 'none' ? ROUTES.time : ROUTES.intake);
          }}>
          <View style={styles.row}>
            <View style={styles.flex}>
              <View style={styles.titleRow}>
                <AppText variant="heading">{f.l(service.name)}</AppText>
                {service.priority ? (
                  <View style={styles.tag}>
                    <AppText variant="micro" weight="semibold" color={colors.danger}>
                      {t('priority')}
                    </AppText>
                  </View>
                ) : null}
              </View>
              <AppText variant="caption" color={colors.muted}>
                {f.l(service.description)}
              </AppText>
            </View>
            <View style={styles.price}>
              <AppText variant="label" color={colors.gold}>
                {f.l(service.price)}
              </AppText>
              <AppText variant="micro" color={colors.muted} numeric>
                {serviceDuration(settings, clinic, service)} {t('minutes')}
              </AppText>
            </View>
          </View>
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  lead: { marginBottom: spacing.lg },
  card: { marginBottom: spacing.sm + 1, padding: spacing.md + 1 },
  priorityCard: { borderColor: tint(colors.danger, 0.35) },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  flex: { flex: 1, gap: 2 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  tag: {
    backgroundColor: tint(colors.danger, 0.1),
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 1,
  },
  price: { alignItems: 'flex-end' },
});
