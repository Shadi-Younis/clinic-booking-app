import { activeServices, findClinic, serviceDuration } from '@clinic/core';
import { useMemo } from 'react';

import { useData } from '@/data/RepositoriesProvider';
import { useSettings } from '@/hooks/useClinicData';

import { useBooking } from './store';

/** Resolves the draft's ids into catalog objects + effective duration. */
export function useBookingContext() {
  const { catalog } = useData();
  const { data: settings } = useSettings();
  const draft = useBooking();
  return useMemo(() => {
    const clinic = draft.clinicId ? findClinic(catalog, draft.clinicId) : undefined;
    const service =
      clinic && settings && draft.serviceId
        ? activeServices(settings, clinic).find((s) => s.id === draft.serviceId)
        : undefined;
    const durationMin =
      clinic && service && settings ? serviceDuration(settings, clinic, service) : null;
    const doctor = clinic?.doctors.find((d) => d.id === draft.doctorId);
    return { draft, settings, clinic, service, doctor, durationMin };
  }, [catalog, settings, draft]);
}
