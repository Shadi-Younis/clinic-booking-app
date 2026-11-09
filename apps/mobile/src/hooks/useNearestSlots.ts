import type { BusyInterval, Clinic, NearestSlot } from '@clinic/core';
import { addDays, nearestSlot, SCHEDULING } from '@clinic/core';
import { availabilityKey } from '@clinic/data';
import { useMemo } from 'react';

import { useAvailability, useSettings } from './useClinicData';
import { useClinicNow } from './useClinicNow';

const EMPTY: readonly BusyInterval[] = [];

/** Earliest free slot per clinic, for a visit of `durationMin` minutes. */
export function useNearestSlots(
  clinics: readonly Clinic[],
  durationMin: number,
): ReadonlyMap<string, NearestSlot | null> {
  const now = useClinicNow();
  const { data: settings } = useSettings();
  const doctorIds = useMemo(() => clinics.flatMap((c) => c.doctors.map((d) => d.id)), [clinics]);
  const { data: busy } = useAvailability(
    doctorIds,
    now.date,
    addDays(now.date, SCHEDULING.NEAREST_SEARCH_DAYS),
  );

  return useMemo(() => {
    const result = new Map<string, NearestSlot | null>();
    if (!settings || !busy) return result;
    for (const clinic of clinics) {
      result.set(
        clinic.id,
        nearestSlot({
          doctorIds: clinic.doctors.map((d) => d.id),
          durationMin,
          settings,
          now,
          busyFor: (doctorId, date) => busy.get(availabilityKey(doctorId, date)) ?? EMPTY,
        }),
      );
    }
    return result;
  }, [clinics, durationMin, settings, busy, now]);
}
