import type {
  Appointment,
  AppointmentSource,
  AppointmentStatus,
  BookingRequestInput,
  Catalog,
  ClinicSettings,
} from '@clinic/core';
import {
  BookingRequestSchema,
  busyIntervals,
  canTransition,
  clinicNow,
  createDefaultSettings,
  generateBookingCode,
  planBooking,
} from '@clinic/core';

import { DataError } from '../errors';
import type { Repositories } from '../ports';
import { availabilityKey, deskPatientUid } from '../ports';
import { Emitter } from './emitter';
import { seedAppointments } from './seed';

export interface MemoryBackendOptions {
  readonly catalog: Catalog;
  /** Uid of the demo patient using this device. */
  readonly patientUid?: string;
  /** Pre-fill the calendar with realistic demo data. */
  readonly seed?: boolean;
  readonly initialSettings?: ClinicSettings;
  /** Simulated network latency in ms (makes loading states visible). */
  readonly latencyMs?: number;
}

/**
 * Fully working backend that lives in memory. Used for demos, development
 * and tests; implements exactly the same rules as the Cloud Functions via
 * `planBooking` and `canTransition` from @clinic/core.
 */
export function createMemoryRepositories(options: MemoryBackendOptions): Repositories {
  const { catalog } = options;
  const uid = options.patientUid ?? 'demo-patient';
  const delay = () => new Promise<void>((r) => setTimeout(r, options.latencyMs ?? 0));
  const changes = new Emitter();

  let settings = options.initialSettings ?? createDefaultSettings(catalog);
  const now = clinicNow();
  let appointments: Appointment[] = options.seed
    ? seedAppointments({ catalog, settings, today: now.date, nowMinutes: now.minutes })
    : [];

  const commit = (next: Appointment[]) => {
    appointments = next;
    changes.emit();
  };
  const watch = (fn: () => void) => {
    fn();
    return changes.subscribe(fn);
  };

  /** Shared booking path for patients and the front desk — same rules as the server. */
  async function book(
    input: BookingRequestInput,
    opts: {
      patientUid: string | ((phone: string) => string);
      source: AppointmentSource;
      status: AppointmentStatus;
    },
  ): Promise<Appointment> {
    await delay();
    const parsed = BookingRequestSchema.safeParse(input);
    if (!parsed.success) throw new DataError('invalid_request', parsed.error.message);
    const request = parsed.data;
    const plan = planBooking(request, {
      catalog,
      settings,
      busy: busyIntervals(appointments, request.doctorId, request.date),
      now: clinicNow(),
    });
    if (!plan.ok) throw new DataError(plan.reason);
    const timestamp = Date.now();
    const patientUid =
      typeof opts.patientUid === 'function'
        ? opts.patientUid(request.patientPhone)
        : opts.patientUid;
    const appointment: Appointment = {
      id: `mem-${timestamp.toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      code: generateBookingCode(),
      clinicId: request.clinicId,
      serviceId: request.serviceId,
      doctorId: request.doctorId,
      date: request.date,
      startMin: request.startMin,
      durationMin: plan.durationMin,
      status: opts.status,
      patient: { uid: patientUid, name: request.patientName, phone: request.patientPhone },
      intake: request.intake,
      note: request.note,
      flags: plan.flags,
      source: opts.source,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    commit([...appointments, appointment]);
    return appointment;
  }

  return {
    backend: 'memory',
    settings: {
      subscribe: (onChange) => watch(() => onChange(settings)),
      async save(next) {
        await delay();
        settings = next;
        changes.emit();
      },
    },
    availability: {
      subscribeRange({ doctorIds, from, to }, onChange) {
        return watch(() => {
          const map = new Map<string, ReturnType<typeof busyIntervals>>();
          for (const doctorId of doctorIds) {
            for (const a of appointments) {
              if (a.doctorId !== doctorId || a.date < from || a.date > to) continue;
              const key = availabilityKey(doctorId, a.date);
              if (!map.has(key)) map.set(key, busyIntervals(appointments, doctorId, a.date));
            }
          }
          onChange(map);
        });
      },
    },
    patientAppointments: {
      subscribeMine: (onChange) =>
        watch(() => onChange(appointments.filter((a) => a.patient.uid === uid))),
    },
    staffAppointments: {
      subscribeRange: ({ from, to }, onChange) =>
        watch(() => onChange(appointments.filter((a) => a.date >= from && a.date <= to))),
      async updateStatus(id, status: AppointmentStatus) {
        await delay();
        const current = appointments.find((a) => a.id === id);
        if (!current) throw new DataError('not_found');
        if (!canTransition(current.status, status, 'staff'))
          throw new DataError('transition_not_allowed');
        commit(
          appointments.map((a) => (a.id === id ? { ...a, status, updatedAt: Date.now() } : a)),
        );
      },
      // Desk bookings are confirmed immediately; the patient is identified by phone.
      createDeskBooking: (input) =>
        book(input, { patientUid: deskPatientUid, source: 'desk', status: 'confirmed' }),
    },
    booking: {
      create: (input) => book(input, { patientUid: uid, source: 'app', status: 'pending' }),
      async cancel(id) {
        await delay();
        const current = appointments.find((a) => a.id === id);
        if (!current) throw new DataError('not_found');
        if (current.patient.uid !== uid) throw new DataError('permission_denied');
        if (!canTransition(current.status, 'cancelled', 'patient'))
          throw new DataError('transition_not_allowed');
        commit(
          appointments.map((a) =>
            a.id === id ? { ...a, status: 'cancelled', updatedAt: Date.now() } : a,
          ),
        );
      },
    },
    session: {
      currentUid: () => uid,
      onChange: (listener) => {
        listener(uid);
        return () => undefined;
      },
    },
  };
}
