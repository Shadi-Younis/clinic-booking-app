/** Firestore collection and document names — the single source of truth. */
export const COLLECTIONS = {
  APPOINTMENTS: 'appointments',
  AVAILABILITY: 'availability',
  SETTINGS: 'settings',
  USERS: 'users',
} as const;

export const SETTINGS_DOC_ID = 'clinic';

/** Callable Cloud Function names. */
export const FUNCTIONS = {
  CREATE_BOOKING: 'createBooking',
  CREATE_DESK_BOOKING: 'createDeskBooking',
  CANCEL_BOOKING: 'cancelBooking',
  UPDATE_APPOINTMENT_STATUS: 'updateAppointmentStatus',
  SET_USER_ROLE: 'setUserRole',
} as const;

export const ROLES = ['patient', 'staff', 'admin'] as const;
export type Role = (typeof ROLES)[number];

/** Availability documents are keyed `${doctorId}_${dateKey}`. */
export const availabilityDocId = (doctorId: string, dateKey: string): string =>
  `${doctorId}_${dateKey}`;
