import type { Appointment } from '@clinic/core';
import { findClinic, findService } from '@clinic/core';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

import { ClinicBadge } from '@/components/ClinicBadge';
import { Icon } from '@/components/icons/Icon';
import { LanguageSwitch } from '@/components/LanguageSwitch';
import { AppText, StatusPill } from '@/components/ui';
import { useData } from '@/data/RepositoriesProvider';
import { useClinicNow } from '@/hooks/useClinicNow';
import { useFormat } from '@/hooks/useFormat';
import { useI18n } from '@/i18n/I18nProvider';
import { colors, goldGradient, radius, shadow, spacing } from '@/theme';

/** Soft champagne glow and hairline rings behind the greeting. */
function Ornament() {
  return (
    <Svg width={260} height={260} style={styles.ornament} pointerEvents="none">
      <Defs>
        <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={colors.goldLight} stopOpacity={0.35} />
          <Stop offset="1" stopColor={colors.goldLight} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={130} cy={130} r={130} fill="url(#glow)" />
      <Circle cx={130} cy={150} r={60} stroke={colors.goldLight} strokeOpacity={0.45} fill="none" />
      <Circle cx={130} cy={150} r={78} stroke={colors.goldLight} strokeOpacity={0.2} fill="none" />
    </Svg>
  );
}

export function HomeHero({
  patientFirstName,
  nextVisit,
  onBook,
}: {
  patientFirstName: string | null;
  nextVisit?: Appointment;
  onBook: () => void;
}) {
  const { t } = useI18n();
  const { catalog } = useData();
  const f = useFormat();
  const { minutes } = useClinicNow();
  const clinic = nextVisit ? findClinic(catalog, nextVisit.clinicId) : undefined;
  const service = clinic && nextVisit ? findService(clinic, nextVisit.serviceId) : undefined;
  const doctor = clinic?.doctors.find((d) => d.id === nextVisit?.doctorId);
  const brand = catalog.brand;

  return (
    <View style={styles.hero}>
      <Ornament />
      <View style={styles.top}>
        <View style={styles.mono}>
          <AppText variant="heading" color={colors.gold}>
            {f.l(brand.name).charAt(0)}
          </AppText>
        </View>
        <View style={styles.brandText}>
          <AppText variant="heading">{f.l(brand.name)}</AppText>
          <AppText variant="micro" color={colors.muted}>
            {f.l(brand.tagline)}
          </AppText>
        </View>
        <LanguageSwitch />
      </View>

      <View style={styles.eyebrow}>
        <View style={styles.eyebrowLine} />
        <AppText variant="micro" weight="semibold" color={colors.gold}>
          {minutes < 12 * 60 ? t('goodMorning') : t('goodEvening')}
        </AppText>
      </View>
      <AppText variant="display" accessibilityRole="header">
        {patientFirstName ?? t('welcome')}
      </AppText>
      <AppText variant="body" color={colors.muted}>
        {t('homeQuestion')}
      </AppText>

      {nextVisit && clinic && service ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/visits')}
          style={[styles.ticket, shadow.gold]}>
          <ClinicBadge clinic={clinic} size={44} />
          <View style={styles.ticketBody}>
            <View style={styles.ticketHead}>
              <AppText variant="micro" color={colors.muted}>
                {t('nextVisit')}
              </AppText>
              <StatusPill status={nextVisit.status} />
            </View>
            <AppText variant="heading">{f.l(service.name)}</AppText>
            {doctor ? (
              <AppText variant="caption" color={colors.muted}>
                {f.l(doctor.name)}
              </AppText>
            ) : null}
          </View>
          <View style={styles.ticketWhen}>
            <AppText variant="micro" color={colors.muted}>
              {f.day(nextVisit.date)}
            </AppText>
            <AppText variant="heading" numeric>
              {f.time(nextVisit.startMin)}
            </AppText>
          </View>
        </Pressable>
      ) : (
        <Pressable
          accessibilityRole="button"
          onPress={onBook}
          style={[styles.ctaWrap, shadow.gold]}>
          <LinearGradient
            colors={goldGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.cta}>
            <AppText variant="heading" color={colors.onPrimary}>
              {t('bookCta')}
            </AppText>
            <Icon name="forward" color={colors.onPrimary} />
          </LinearGradient>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.surface,
    padding: spacing.xl,
    paddingTop: spacing.lg,
    gap: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    overflow: 'hidden',
  },
  ornament: { position: 'absolute', top: -70, end: -80 },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
    marginBottom: spacing.xl,
  },
  mono: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.goldLight,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: { flex: 1 },
  eyebrow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  eyebrowLine: { width: 18, height: 1, backgroundColor: colors.gold },
  ticket: {
    marginTop: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md + 2,
    borderWidth: 1,
    borderColor: colors.goldLight,
  },
  ticketBody: { flex: 1, gap: 2 },
  ticketHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  ticketWhen: {
    alignItems: 'center',
    paddingStart: spacing.md,
    borderStartWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.goldLight,
  },
  ctaWrap: { marginTop: spacing.lg, borderRadius: radius.lg, overflow: 'hidden' },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg + 2,
    paddingVertical: spacing.lg,
  },
});
