import type { Appointment, BusyInterval, ClinicSettings, DateKey } from '@clinic/core';
import { activeClinics, isActive, sortByTime } from '@clinic/core';
import { useMemo } from 'react';

import { useData } from '@/data/RepositoriesProvider';

import { useClinicNow } from './useClinicNow';
import { useSubscription } from './useSubscription';

export function useSettings() {
  const { repos } = useData();
  return useSubscription<ClinicSettings>((ok, err) => repos.settings.subscribe(ok, err), [repos]);
}

/** Enabled clinics, honouring the owner's module switches. */
export function useActiveClinics() {
  const { catalog } = useData();
  const { data: settings } = useSettings();
  return useMemo(() => (settings ? activeClinics(catalog, settings) : []), [catalog, settings]);
}

export function useAvailability(doctorIds: readonly string[], from: DateKey, to: DateKey) {
  const { repos } = useData();
  const key = doctorIds.join(',');
  return useSubscription<ReadonlyMap<string, readonly BusyInterval[]>>(
    (ok, err) => repos.availability.subscribeRange({ doctorIds, from, to }, ok, err),
    [repos, key, from, to],
  );
}

export function useMyVisits() {
  const { repos } = useData();
  const now = useClinicNow();
  const state = useSubscription<Appointment[]>(
    (ok, err) => repos.patientAppointments.subscribeMine(ok, err),
    [repos],
  );

  return useMemo(() => {
    const all = sortByTime(state.data ?? []);
    const isUpcoming = (a: Appointment) =>
      isActive(a.status) &&
      (a.date > now.date || (a.date === now.date && a.startMin + a.durationMin >= now.minutes));
    return {
      loading: state.loading,
      error: state.error,
      upcoming: all.filter(isUpcoming),
      past: all.filter((a) => !isUpcoming(a)).reverse(),
    };
  }, [state, now]);
}
