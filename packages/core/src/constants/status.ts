export const APPOINTMENT_STATUSES = [
  'pending',
  'confirmed',
  'arrived',
  'done',
  'cancelled',
  'noshow',
] as const;

export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

/** Statuses in which an appointment still occupies the doctor's calendar. */
export const ACTIVE_STATUSES: readonly AppointmentStatus[] = ['pending', 'confirmed', 'arrived'];

/** Statuses that block a time slot (everything except cancelled). */
export const SLOT_BLOCKING_STATUSES: readonly AppointmentStatus[] = [
  'pending',
  'confirmed',
  'arrived',
  'done',
  'noshow',
];

export type Actor = 'patient' | 'staff' | 'system';

/**
 * Allowed status transitions per actor. This single table is enforced by the
 * apps (to decide which buttons to show) and by Cloud Functions (to authorise).
 */
export const STATUS_TRANSITIONS: Record<
  AppointmentStatus,
  Partial<Record<AppointmentStatus, readonly Actor[]>>
> = {
  pending: { confirmed: ['staff'], cancelled: ['staff', 'patient', 'system'] },
  confirmed: {
    arrived: ['staff'],
    noshow: ['staff', 'system'],
    cancelled: ['staff', 'patient'],
  },
  arrived: { done: ['staff'] },
  done: {},
  cancelled: { pending: ['staff'] },
  noshow: {},
};
