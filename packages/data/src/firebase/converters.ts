import type { Appointment, BusyInterval, ClinicSettings } from '@clinic/core';
import { APPOINTMENT_STATUSES, IntakeSchema } from '@clinic/core';
import type { DocumentData, QueryDocumentSnapshot } from 'firebase/firestore';

/**
 * Firestore documents are untrusted input as far as the client is concerned:
 * every read goes through a converter that validates shape before the UI sees it.
 */
const asNumber = (v: unknown, fallback = 0): number => (typeof v === 'number' ? v : fallback);
const asString = (v: unknown, fallback = ''): string => (typeof v === 'string' ? v : fallback);
const toMillis = (v: unknown): number =>
  typeof v === 'number'
    ? v
    : v && typeof (v as { toMillis?: () => number }).toMillis === 'function'
      ? (v as { toMillis: () => number }).toMillis()
      : 0;

export function appointmentFromDoc(snap: QueryDocumentSnapshot<DocumentData>): Appointment | null {
  const d = snap.data();
  const intake = IntakeSchema.safeParse(d.intake);
  const status = APPOINTMENT_STATUSES.find((s) => s === d.status);
  if (!intake.success || !status) return null;
  return {
    id: snap.id,
    code: asString(d.code),
    clinicId: asString(d.clinicId),
    serviceId: asString(d.serviceId),
    doctorId: asString(d.doctorId),
    date: asString(d.date),
    startMin: asNumber(d.startMin),
    durationMin: asNumber(d.durationMin, 30),
    status,
    patient: {
      uid: asString(d.patient?.uid),
      name: asString(d.patient?.name),
      phone: asString(d.patient?.phone),
    },
    intake: intake.data,
    note: asString(d.note),
    flags: {
      urgent: d.flags?.urgent === true,
      safety: Array.isArray(d.flags?.safety) ? d.flags.safety : [],
    },
    source: d.source === 'desk' ? 'desk' : 'app',
    createdAt: toMillis(d.createdAt),
    updatedAt: toMillis(d.updatedAt),
  };
}

export function busyFromDoc(d: DocumentData): BusyInterval[] {
  if (!Array.isArray(d.busy)) return [];
  return d.busy
    .filter(
      (b: unknown): b is BusyInterval =>
        !!b &&
        typeof (b as BusyInterval).startMin === 'number' &&
        typeof (b as BusyInterval).endMin === 'number',
    )
    .map((b: BusyInterval) => ({ startMin: b.startMin, endMin: b.endMin }));
}

/** Merge stored settings over defaults so new catalog entries appear automatically. */
export function settingsFromDoc(
  d: DocumentData | undefined,
  defaults: ClinicSettings,
): ClinicSettings {
  if (!d) return defaults;
  const clinics: Record<string, ClinicSettings['clinics'][string]> = { ...defaults.clinics };
  for (const [id, base] of Object.entries(defaults.clinics)) {
    const stored = d.clinics?.[id];
    if (!stored) continue;
    clinics[id] = {
      enabled: stored.enabled !== false,
      services: Object.fromEntries(
        Object.entries(base.services).map(([sid, sBase]) => {
          const s = stored.services?.[sid];
          return [
            sid,
            s
              ? {
                  enabled: s.enabled !== false,
                  durationMin: asNumber(s.durationMin, sBase.durationMin),
                }
              : sBase,
          ];
        }),
      ),
    };
  }
  return {
    brandName: asString(d.brandName),
    openMin: asNumber(d.openMin, defaults.openMin),
    closeMin: asNumber(d.closeMin, defaults.closeMin),
    closedWeekdays: Array.isArray(d.closedWeekdays) ? d.closedWeekdays : defaults.closedWeekdays,
    clinics,
  };
}
