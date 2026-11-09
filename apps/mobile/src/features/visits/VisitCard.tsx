import type { Appointment } from '@clinic/core';
import { canTransition, findClinic, findService } from '@clinic/core';
import { StyleSheet, View } from 'react-native';

import { ClinicBadge } from '@/components/ClinicBadge';
import { Icon } from '@/components/icons/Icon';
import { AppText, Button, Card, StatusPill } from '@/components/ui';
import { useData } from '@/data/RepositoriesProvider';
import { useFormat } from '@/hooks/useFormat';
import { useI18n } from '@/i18n/I18nProvider';
import { colors, spacing } from '@/theme';

export function VisitCard({
  appointment: a,
  onCancel,
}: {
  appointment: Appointment;
  onCancel?: (a: Appointment) => void;
}) {
  const { t } = useI18n();
  const f = useFormat();
  const { catalog } = useData();
  const clinic = findClinic(catalog, a.clinicId);
  const service = clinic && findService(clinic, a.serviceId);
  const doctor = clinic?.doctors.find((d) => d.id === a.doctorId);
  if (!clinic || !service) return null;
  const cancellable = !!onCancel && canTransition(a.status, 'cancelled', 'patient');

  return (
    <Card style={styles.card}>
      <View style={styles.head}>
        <ClinicBadge clinic={clinic} size={44} />
        <View style={styles.flex}>
          <AppText variant="heading">{f.l(service.name)}</AppText>
          <AppText variant="caption" color={colors.muted}>
            {doctor ? f.l(doctor.name) : ''} · {f.l(clinic.shortName)}
          </AppText>
        </View>
        <StatusPill status={a.status} />
      </View>
      <View style={styles.foot}>
        <View style={styles.when}>
          <Icon name="calendar" size={16} color={colors.muted} />
          <AppText variant="caption" numeric>
            {f.day(a.date)} · {f.time(a.startMin)}
          </AppText>
        </View>
        {cancellable ? (
          <Button size="sm" variant="ghost" label={t('cancel')} onPress={() => onCancel(a)} />
        ) : (
          <AppText variant="micro" color={colors.muted} numeric>
            {a.code}
          </AppText>
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { padding: 0, marginBottom: spacing.md },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg },
  flex: { flex: 1, gap: 2 },
  foot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    borderTopWidth: 1,
    borderStyle: 'dashed',
    borderTopColor: colors.line,
  },
  when: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs + 2 },
});
