import type { BusyInterval, Clinic, DateKey, DayPart, Minutes } from '@clinic/core';
import {
  dateRange,
  dayPartOf,
  freeSlots,
  isClosedDay,
  parseDateKey,
  SCHEDULING,
  weekdayOf,
  weekdayShort,
} from '@clinic/core';
import { availabilityKey } from '@clinic/data';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { accentOf } from '@/components/ClinicBadge';
import { AppText, Field } from '@/components/ui';
import { useI18n } from '@/i18n/I18nProvider';
import { useFormat } from '@/hooks/useFormat';
import { colors, radius, spacing, tint } from '@/theme';
import type { ClinicSettings } from '@clinic/core';

const EMPTY: readonly BusyInterval[] = [];
const PARTS: readonly { part: DayPart; key: 'morning' | 'afternoon' | 'evening' }[] = [
  { part: 'morning', key: 'morning' },
  { part: 'afternoon', key: 'afternoon' },
  { part: 'evening', key: 'evening' },
];

export interface SlotPickerProps {
  readonly clinic: Clinic;
  readonly settings: ClinicSettings;
  readonly durationMin: number;
  readonly busy: ReadonlyMap<string, readonly BusyInterval[]>;
  readonly now: { date: DateKey; minutes: Minutes };
  readonly doctorId: string;
  readonly date: DateKey;
  readonly startMin: Minutes | null;
  readonly onDoctor: (id: string) => void;
  readonly onDate: (date: DateKey) => void;
  readonly onSlot: (startMin: Minutes) => void;
}

export function SlotPicker(p: SlotPickerProps) {
  const { t, locale } = useI18n();
  const f = useFormat();
  const accent = accentOf(p.clinic);
  const slotsFor = (doctorId: string, date: DateKey) =>
    freeSlots({
      date,
      durationMin: p.durationMin,
      busy: p.busy.get(availabilityKey(doctorId, date)) ?? EMPTY,
      settings: p.settings,
      now: p.now,
    });
  const days = dateRange(p.now.date, SCHEDULING.BOOKING_HORIZON_DAYS);
  const slots = slotsFor(p.doctorId, p.date);

  return (
    <>
      <Field label={t('doctor')}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.hList}>
          {p.clinic.doctors.map((d) => {
            const on = d.id === p.doctorId;
            return (
              <Pressable
                key={d.id}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                onPress={() => p.onDoctor(d.id)}
                style={[styles.doctor, on && styles.doctorOn]}>
                <View style={[styles.avatar, { backgroundColor: tint(accent, 0.12) }]}>
                  <AppText variant="label" color={accent}>
                    {f
                      .l(d.name)
                      .replace(/^(د\.|ד״ר|Dr\.)\s*/, '')
                      .charAt(0)}
                  </AppText>
                </View>
                <View>
                  <AppText variant="label">{f.l(d.name)}</AppText>
                  <AppText variant="micro" color={colors.muted}>
                    {f.l(d.role)}
                  </AppText>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
      </Field>

      <Field label={t('day')}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.hList}>
          {days.map((d) => {
            const closed = isClosedDay(d, p.settings);
            const count = closed ? 0 : slotsFor(p.doctorId, d).length;
            const on = d === p.date;
            const disabled = closed || count === 0;
            return (
              <Pressable
                key={d}
                accessibilityRole="radio"
                accessibilityState={{ selected: on, disabled }}
                accessibilityLabel={f.date(d)}
                disabled={disabled}
                onPress={() => p.onDate(d)}
                style={[styles.day, on && styles.dayOn, disabled && styles.disabled]}>
                <AppText variant="micro" color={on ? colors.goldLight : colors.muted}>
                  {d === p.now.date ? t('today') : weekdayShort(weekdayOf(d), locale)}
                </AppText>
                <AppText variant="title" color={on ? colors.onPrimary : colors.ink} numeric>
                  {parseDateKey(d).day}
                </AppText>
                <AppText
                  variant="micro"
                  color={on ? colors.goldLight : disabled ? colors.muted : colors.success}>
                  {closed ? t('closed') : count ? t('slotsCount', { n: count }) : t('full')}
                </AppText>
              </Pressable>
            );
          })}
        </ScrollView>
      </Field>

      <Field label={t('time')} hint={t('visitLength', { n: p.durationMin })}>
        {slots.length === 0 ? (
          <AppText variant="body" color={colors.muted} align="center" style={styles.empty}>
            {t('noSlotsThisDay')}
          </AppText>
        ) : (
          PARTS.map(({ part, key }) => {
            const group = slots.filter((s) => dayPartOf(s) === part);
            if (!group.length) return null;
            return (
              <View key={part} style={styles.group}>
                <AppText variant="micro" color={colors.muted}>
                  {t(key)}
                </AppText>
                <View style={styles.grid}>
                  {group.map((s) => {
                    const on = s === p.startMin;
                    return (
                      <Pressable
                        key={s}
                        accessibilityRole="radio"
                        accessibilityState={{ selected: on }}
                        accessibilityLabel={f.time(s)}
                        onPress={() => p.onSlot(s)}
                        style={[styles.slot, on && styles.slotOn]}>
                        <AppText
                          variant="label"
                          weight="medium"
                          color={on ? colors.onPrimary : colors.ink}
                          numeric>
                          {f.time(s, true)}
                        </AppText>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            );
          })
        )}
      </Field>
    </>
  );
}

const styles = StyleSheet.create({
  hList: { gap: spacing.sm, paddingVertical: 2 },
  doctor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 1,
    padding: spacing.sm + 1,
    paddingEnd: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  doctorOn: { borderColor: colors.gold, borderWidth: 1.5 },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  day: {
    width: 60,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    alignItems: 'center',
  },
  dayOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  disabled: { opacity: 0.4 },
  group: { gap: spacing.sm, marginBottom: spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm - 1 },
  slot: {
    width: '23.5%',
    paddingVertical: spacing.sm + 1,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    alignItems: 'center',
  },
  slotOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  empty: { paddingVertical: spacing.xxl },
});
