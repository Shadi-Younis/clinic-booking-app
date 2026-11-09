import type {
  Appointment,
  BusyInterval,
  ClinicSettings,
  DateKey,
  Locale,
  Localized,
  Minutes,
} from '@clinic/core';
import { activeClinics, clinicNow, formatDate, formatRelativeDay, formatTime } from '@clinic/core';
import { useEffect, useMemo, useState } from 'react';

import { useData } from '@/data/DataProvider';
import { useI18n } from '@/i18n/I18nProvider';

import { useSubscription } from './useSubscription';

export function useClinicNow() {
  const [now, setNow] = useState(clinicNow);
  useEffect(() => {
    const id = setInterval(() => setNow(clinicNow()), 30_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

export function useSettings() {
  const { repos } = useData();
  return useSubscription<ClinicSettings>((ok, err) => repos.settings.subscribe(ok, err), [repos])
    .data;
}

export function useActiveClinics() {
  const { catalog } = useData();
  const settings = useSettings();
  return useMemo(() => (settings ? activeClinics(catalog, settings) : []), [catalog, settings]);
}

export function useStaffAppointments(from: DateKey, to: DateKey): Appointment[] | undefined {
  const { repos } = useData();
  return useSubscription<Appointment[]>(
    (ok, err) => repos.staffAppointments.subscribeRange({ from, to }, ok, err),
    [repos, from, to],
  ).data;
}

export function useAvailability(doctorIds: readonly string[], from: DateKey, to: DateKey) {
  const { repos } = useData();
  const key = doctorIds.join(',');
  return useSubscription<ReadonlyMap<string, readonly BusyInterval[]>>(
    (ok, err) => repos.availability.subscribeRange({ doctorIds, from, to }, ok, err),
    [repos, key, from, to],
  ).data;
}

export interface Formatter {
  readonly locale: Locale;
  l(v: Localized): string;
  time(m: Minutes, compact?: boolean): string;
  date(d: DateKey): string;
  day(d: DateKey): string;
  list(items: readonly string[]): string;
}

export function useFormat(): Formatter {
  const { locale, t } = useI18n();
  const { date: today } = useClinicNow();
  return useMemo(
    () => ({
      locale,
      l: (v) => v[locale],
      time: (m, compact = false) => formatTime(m, locale, compact),
      date: (d) => formatDate(d, locale),
      day: (d) =>
        formatRelativeDay(d, today, locale, { today: t('today'), tomorrow: t('tomorrow') }),
      list: (items) => items.join(locale === 'ar' ? '، ' : ', '),
    }),
    [locale, t, today],
  );
}
