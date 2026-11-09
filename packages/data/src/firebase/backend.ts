import type {
  Appointment,
  AppointmentStatus,
  BookingRequestInput,
  BusyInterval,
  Catalog,
} from '@clinic/core';
import {
  COLLECTIONS,
  createDefaultSettings,
  FUNCTIONS,
  SETTINGS_DOC_ID,
  sortByTime,
} from '@clinic/core';
import type { Auth } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import type { DocumentData, Firestore, Query } from 'firebase/firestore';
import { collection, doc, onSnapshot, query, setDoc, where } from 'firebase/firestore';
import type { Functions } from 'firebase/functions';
import { httpsCallable } from 'firebase/functions';

import { DataError } from '../errors';
import type { Repositories, Unsubscribe } from '../ports';
import { availabilityKey } from '../ports';
import { appointmentFromDoc, busyFromDoc, settingsFromDoc } from './converters';

export interface FirebaseServices {
  readonly firestore: Firestore;
  readonly functions: Functions;
  readonly auth: Auth;
}

/** Firestore `in` queries accept at most 30 values. */
const IN_QUERY_LIMIT = 30;

/** Map Firebase error codes to the app's DataError codes. */
function toDataError(e: unknown): DataError {
  const raw = (e as { code?: string; details?: { reason?: string } }) ?? {};
  const reason = raw.details?.reason;
  if (reason) return new DataError(reason as DataError['code']);
  const code = (raw.code ?? '').replace(/^functions\//, '');
  switch (code) {
    case 'unauthenticated':
      return new DataError('unauthenticated');
    case 'permission-denied':
      return new DataError('permission_denied');
    case 'not-found':
      return new DataError('not_found');
    case 'invalid-argument':
      return new DataError('invalid_request');
    case 'unavailable':
      return new DataError('unavailable');
    default:
      return new DataError('unknown', (e as Error)?.message);
  }
}

const wrapError = (onError?: (e: Error) => void) => (e: unknown) => onError?.(toDataError(e));

/**
 * Firebase implementation of the ports. Writes that need business rules
 * (booking, cancelling, status changes) go through callable Cloud Functions;
 * the client only ever reads documents it is allowed to see.
 */
export function createFirebaseRepositories(
  services: FirebaseServices,
  catalog: Catalog,
): Repositories {
  const { firestore: db, functions, auth } = services;
  const defaults = createDefaultSettings(catalog);
  const call = <Req, Res>(name: string) => httpsCallable<Req, Res>(functions, name);

  const appointmentsQuery = (
    q: Query<DocumentData>,
    onChange: (a: Appointment[]) => void,
    onError?: (e: Error) => void,
  ) =>
    onSnapshot(
      q,
      (snap) =>
        onChange(
          sortByTime(snap.docs.map(appointmentFromDoc).filter((a): a is Appointment => a !== null)),
        ),
      wrapError(onError),
    );

  return {
    backend: 'firebase',
    settings: {
      subscribe: (onChange, onError) =>
        onSnapshot(
          doc(db, COLLECTIONS.SETTINGS, SETTINGS_DOC_ID),
          (snap) => onChange(settingsFromDoc(snap.data(), defaults)),
          wrapError(onError),
        ),
      async save(next) {
        try {
          await setDoc(doc(db, COLLECTIONS.SETTINGS, SETTINGS_DOC_ID), next);
        } catch (e) {
          throw toDataError(e);
        }
      },
    },
    availability: {
      subscribeRange({ doctorIds, from, to }, onChange, onError) {
        const chunks: string[][] = [];
        for (let i = 0; i < doctorIds.length; i += IN_QUERY_LIMIT)
          chunks.push(doctorIds.slice(i, i + IN_QUERY_LIMIT));
        const parts = new Map<number, Map<string, BusyInterval[]>>();
        const emit = () => {
          const merged = new Map<string, BusyInterval[]>();
          parts.forEach((m) => m.forEach((v, k) => merged.set(k, v)));
          onChange(merged);
        };
        const unsubs: Unsubscribe[] = chunks.map((ids, index) =>
          onSnapshot(
            query(
              collection(db, COLLECTIONS.AVAILABILITY),
              where('doctorId', 'in', ids),
              where('date', '>=', from),
              where('date', '<=', to),
            ),
            (snap) => {
              const m = new Map<string, BusyInterval[]>();
              snap.docs.forEach((d) => {
                const data = d.data();
                m.set(availabilityKey(String(data.doctorId), String(data.date)), busyFromDoc(data));
              });
              parts.set(index, m);
              emit();
            },
            wrapError(onError),
          ),
        );
        if (chunks.length === 0) onChange(new Map());
        return () => unsubs.forEach((u) => u());
      },
    },
    patientAppointments: {
      subscribeMine(onChange, onError) {
        let inner: Unsubscribe | null = null;
        const outer = onAuthStateChanged(auth, (user) => {
          inner?.();
          inner = null;
          if (!user) return onChange([]);
          inner = appointmentsQuery(
            query(collection(db, COLLECTIONS.APPOINTMENTS), where('patient.uid', '==', user.uid)),
            onChange,
            onError,
          );
        });
        return () => {
          inner?.();
          outer();
        };
      },
    },
    staffAppointments: {
      subscribeRange: ({ from, to }, onChange, onError) =>
        appointmentsQuery(
          query(
            collection(db, COLLECTIONS.APPOINTMENTS),
            where('date', '>=', from),
            where('date', '<=', to),
          ),
          onChange,
          onError,
        ),
      async updateStatus(appointmentId: string, status: AppointmentStatus) {
        try {
          await call<{ appointmentId: string; status: AppointmentStatus }, void>(
            FUNCTIONS.UPDATE_APPOINTMENT_STATUS,
          )({ appointmentId, status });
        } catch (e) {
          throw toDataError(e);
        }
      },
      async createDeskBooking(request: BookingRequestInput) {
        try {
          const res = await call<BookingRequestInput, { appointment: Appointment }>(
            FUNCTIONS.CREATE_DESK_BOOKING,
          )(request);
          return res.data.appointment;
        } catch (e) {
          throw toDataError(e);
        }
      },
    },
    booking: {
      async create(request: BookingRequestInput) {
        try {
          const res = await call<BookingRequestInput, { appointment: Appointment }>(
            FUNCTIONS.CREATE_BOOKING,
          )(request);
          return res.data.appointment;
        } catch (e) {
          throw toDataError(e);
        }
      },
      async cancel(appointmentId: string) {
        try {
          await call<{ appointmentId: string }, void>(FUNCTIONS.CANCEL_BOOKING)({ appointmentId });
        } catch (e) {
          throw toDataError(e);
        }
      },
    },
    session: {
      currentUid: () => auth.currentUser?.uid ?? null,
      onChange: (listener) => onAuthStateChanged(auth, (user) => listener(user?.uid ?? null)),
    },
  };
}
