import type { AppointmentStatus } from '@clinic/core';
import {
  BookingRequestSchema,
  canTransition,
  CancelRequestSchema,
  clinicNow,
  COLLECTIONS,
  generateBookingCode,
  planBooking,
  APPOINTMENT_STATUSES,
} from '@clinic/core';
import { FieldValue } from 'firebase-admin/firestore';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { z } from 'zod';

import { readBusy, writeBusy } from './availability';
import { catalog, db, loadSettings, reject, requireAuth, requireStaff } from './context';

/**
 * Writes a booking: validates with the same schema and rules the app uses,
 * then writes the appointment and the doctor's availability in one
 * transaction. Two requests racing for the same slot: one wins, the other
 * gets `slot_unavailable`.
 */
async function writeBooking(
  data: unknown,
  who: {
    patientUid: (phone: string) => string;
    source: 'app' | 'desk';
    status: AppointmentStatus;
    bookedBy: string;
  },
) {
  const parsed = BookingRequestSchema.safeParse(data);
  if (!parsed.success) throw reject('invalid_request', 'invalid-argument');
  const booking = parsed.data;
  const settings = await loadSettings();
  const ref = db().collection(COLLECTIONS.APPOINTMENTS).doc();

  return db().runTransaction(async (tx) => {
    const busy = await readBusy(tx, booking.doctorId, booking.date);
    const plan = planBooking(booking, { catalog, settings, busy, now: clinicNow() });
    if (!plan.ok) throw reject(plan.reason);

    const now = Date.now();
    const doc = {
      code: generateBookingCode(),
      clinicId: booking.clinicId,
      serviceId: booking.serviceId,
      doctorId: booking.doctorId,
      date: booking.date,
      startMin: booking.startMin,
      durationMin: plan.durationMin,
      status: who.status,
      patient: {
        uid: who.patientUid(booking.patientPhone),
        name: booking.patientName,
        phone: booking.patientPhone,
      },
      intake: booking.intake,
      note: booking.note,
      flags: plan.flags,
      source: who.source,
      bookedBy: who.bookedBy,
      createdAt: now,
      updatedAt: now,
    };
    tx.create(ref, doc);
    writeBusy(
      tx,
      booking.doctorId,
      booking.date,
      [...busy, { startMin: doc.startMin, endMin: doc.startMin + doc.durationMin }].sort(
        (a, b) => a.startMin - b.startMin,
      ),
    );
    return { id: ref.id, ...doc };
  });
}

/** createBooking — a signed-in patient books for themselves; the clinic confirms. */
export const createBooking = onCall(async (request) => {
  const { uid } = requireAuth(request);
  const appointment = await writeBooking(request.data, {
    patientUid: () => uid,
    source: 'app',
    status: 'pending',
    bookedBy: uid,
  });
  return { appointment };
});

/** createDeskBooking — staff book a phone call or walk-in; confirmed immediately. */
export const createDeskBooking = onCall(async (request) => {
  const { uid } = requireStaff(request);
  const appointment = await writeBooking(request.data, {
    patientUid: (phone) => `desk:${phone}`,
    source: 'desk',
    status: 'confirmed',
    bookedBy: uid,
  });
  return { appointment };
});

/** cancelBooking — a patient cancels their own appointment. */
export const cancelBooking = onCall(async (request) => {
  const { uid } = requireAuth(request);
  const parsed = CancelRequestSchema.safeParse(request.data);
  if (!parsed.success) throw reject('invalid_request', 'invalid-argument');
  const ref = db().collection(COLLECTIONS.APPOINTMENTS).doc(parsed.data.appointmentId);

  await db().runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw new HttpsError('not-found', 'not_found');
    const appt = snap.data()!;
    if (appt.patient?.uid !== uid) throw new HttpsError('permission-denied', 'permission_denied');
    if (!canTransition(appt.status, 'cancelled', 'patient')) throw reject('transition_not_allowed');
    const busy = await readBusy(tx, appt.doctorId, appt.date);
    tx.update(ref, {
      status: 'cancelled',
      updatedAt: Date.now(),
      cancelledAt: FieldValue.serverTimestamp(),
    });
    writeBusy(
      tx,
      appt.doctorId,
      appt.date,
      busy.filter((b) => b.startMin !== appt.startMin),
    );
  });
});

const StatusRequestSchema = z.object({
  appointmentId: z.string().min(1).max(64),
  status: z.enum(APPOINTMENT_STATUSES),
});

/** updateAppointmentStatus — staff move an appointment through its lifecycle. */
export const updateAppointmentStatus = onCall(async (request) => {
  const { uid } = requireStaff(request);
  const parsed = StatusRequestSchema.safeParse(request.data);
  if (!parsed.success) throw reject('invalid_request', 'invalid-argument');
  const { appointmentId, status } = parsed.data;
  const ref = db().collection(COLLECTIONS.APPOINTMENTS).doc(appointmentId);

  await db().runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw new HttpsError('not-found', 'not_found');
    const appt = snap.data()!;
    if (!canTransition(appt.status, status, 'staff')) throw reject('transition_not_allowed');
    const busy = await readBusy(tx, appt.doctorId, appt.date);
    const self = {
      startMin: appt.startMin as number,
      endMin: (appt.startMin as number) + (appt.durationMin as number),
    };
    const others = busy.filter((b) => b.startMin !== self.startMin);
    if (
      status === 'pending' &&
      others.some((b) => b.startMin < self.endMin && self.startMin < b.endMin)
    ) {
      throw reject('slot_unavailable');
    }
    tx.update(ref, { status, updatedAt: Date.now(), [`statusBy.${status}`]: uid });
    writeBusy(
      tx,
      appt.doctorId,
      appt.date,
      status === 'cancelled' ? others : [...others, self].sort((a, b) => a.startMin - b.startMin),
    );
  });
});
