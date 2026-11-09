import { clinicNow } from '@clinic/core';
import { useEffect, useState } from 'react';

/** Clinic-local date and minute, refreshed every 30 seconds. */
export function useClinicNow() {
  const [now, setNow] = useState(clinicNow);
  useEffect(() => {
    const id = setInterval(() => setNow(clinicNow()), 30_000);
    return () => clearInterval(id);
  }, []);
  return now;
}
