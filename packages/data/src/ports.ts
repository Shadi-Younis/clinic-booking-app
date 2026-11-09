import type {
  Appointment,
  AppointmentStatus,
  BookingRequestInput,
  BusyInterval,
  ClinicSettings,
  DateKey,
} from '@clinic/core';

/**
 * Ports — what the apps need from a backend. Screens depend only on these
 * interfaces, never on Firebase directly, so the backend can be swapped
 * (in-memory demo ↔ Firebase) with one line in the app's config.
 */
export type Unsubscribe = () => void;

export interface SettingsRepository {
  subscribe(
    onChange: (settings: ClinicSettings) => void,
    onError?: (e: Error) => void,
  ): Unsubscribe;
  /** Staff/admin only (enforced by security rules). */
  save(settings: ClinicSettings): Promise<void>;
}

export interface AvailabilityRepository {
  /**
   * Busy intervals for several doctors over a date range, keyed by
   * `availabilityKey(doctorId, date)`. Contains no patient data.
   */
  subscribeRange(
    params: { doctorIds: readonly string[]; from: DateKey; to: DateKey },
    onChange: (busy: ReadonlyMap<string, readonly BusyInterval[]>) => void,
    onError?: (e: Error) => void,
  ): Unsubscribe;
}

export interface PatientAppointmentsRepository {
  subscribeMine(
    onChange: (appointments: Appointment[]) => void,
    onError?: (e: Error) => void,
  ): Unsubscribe;
}

export interface StaffAppointmentsRepository {
  subscribeRange(
    params: { from: DateKey; to: DateKey },
    onChange: (appointments: Appointment[]) => void,
    onError?: (e: Error) => void,
  ): Unsubscribe;
  updateStatus(appointmentId: string, status: AppointmentStatus): Promise<void>;
  /** Front desk books on behalf of a patient (phone call or walk-in). Staff only. */
  createDeskBooking(request: BookingRequestInput): Promise<Appointment>;
}

export interface BookingService {
  create(request: BookingRequestInput): Promise<Appointment>;
  cancel(appointmentId: string): Promise<void>;
}

export interface SessionPort {
  /** Uid of the signed-in patient or staff member, or null. */
  currentUid(): string | null;
  onChange(listener: (uid: string | null) => void): Unsubscribe;
}

export interface Repositories {
  readonly backend: 'memory' | 'firebase';
  readonly settings: SettingsRepository;
  readonly availability: AvailabilityRepository;
  readonly patientAppointments: PatientAppointmentsRepository;
  readonly staffAppointments: StaffAppointmentsRepository;
  readonly booking: BookingService;
  readonly session: SessionPort;
}

export const availabilityKey = (doctorId: string, date: DateKey): string => `${doctorId}_${date}`;

/** Placeholder uid for patients booked by the front desk, until they sign in with that phone. */
export const deskPatientUid = (normalizedPhone: string): string => `desk:${normalizedPhone}`;
