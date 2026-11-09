import type { AppointmentStatus } from '../constants/status';
import type { Intake } from '../intake/schemas';
import type { DateKey, Minutes } from './common';

export type AppointmentSource = 'app' | 'desk';

export interface PatientRef {
  /** Auth uid of the patient (Firebase Auth). */
  readonly uid: string;
  readonly name: string;
  /** Normalised Israeli mobile, e.g. `0521234567`. */
  readonly phone: string;
}

export interface AppointmentFlags {
  readonly urgent: boolean;
  readonly safety: readonly SafetyFlag[];
}

export type SafetyFlag = 'pregnant' | 'bloodThinners' | 'allergy';

export interface Appointment {
  readonly id: string;
  /** Short human code shown to patients and staff, e.g. `MR-4821`. */
  readonly code: string;
  readonly clinicId: string;
  readonly serviceId: string;
  readonly doctorId: string;
  readonly date: DateKey;
  readonly startMin: Minutes;
  readonly durationMin: number;
  readonly status: AppointmentStatus;
  readonly patient: PatientRef;
  readonly intake: Intake;
  readonly note: string;
  readonly flags: AppointmentFlags;
  readonly source: AppointmentSource;
  /** Epoch milliseconds. */
  readonly createdAt: number;
  readonly updatedAt: number;
}

/** Busy interval exposed to patients — never contains patient data. */
export interface BusyInterval {
  readonly startMin: Minutes;
  readonly endMin: Minutes;
}
