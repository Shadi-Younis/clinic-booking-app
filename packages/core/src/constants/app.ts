/**
 * Business-wide constants. Anything a clinic owner may want to change at runtime
 * lives in `ClinicSettings` instead (see types/settings.ts) — these are the
 * fixed rules of the platform.
 */
export const SCHEDULING = {
  /** Granularity of the booking grid, in minutes. */
  SLOT_STEP_MIN: 15,
  /** How many days ahead a patient can book. */
  BOOKING_HORIZON_DAYS: 14,
  /** How far ahead "nearest available slot" searches. */
  NEAREST_SEARCH_DAYS: 21,
  /** A same-day slot must start at least this many minutes from now. */
  MIN_LEAD_TIME_MIN: 20,
  /** Free cancellation window for patients, in hours before the visit. */
  FREE_CANCELLATION_HOURS: 24,
  /** Allowed visit durations a clinic can configure, in minutes. */
  ALLOWED_DURATIONS_MIN: [15, 20, 30, 40, 45, 60, 75, 90, 120] as const,
} as const;

/** All clinic times are stored and computed in this time zone. */
export const CLINIC_TIME_ZONE = 'Asia/Jerusalem';

/** Firebase region for Cloud Functions (data residency: Tel Aviv). */
export const FIREBASE_REGION = 'me-west1';

export const LIMITS = {
  NAME_MIN: 2,
  NAME_MAX: 80,
  NOTE_MAX: 500,
  ALLERGY_MAX: 120,
} as const;
