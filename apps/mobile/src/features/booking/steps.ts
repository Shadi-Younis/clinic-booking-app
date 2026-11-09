import type { IntakeKind, MessageKey } from '@clinic/core';

export type BookingStep = 'clinic' | 'service' | 'intake' | 'time' | 'details';

export const STEP_TITLE: Record<BookingStep, MessageKey> = {
  clinic: 'stepClinic',
  service: 'stepService',
  intake: 'stepIntake',
  time: 'stepTime',
  details: 'stepDetails',
};

/** The questionnaire step only exists for services that need one. */
export const stepsFor = (intake: IntakeKind | null): BookingStep[] =>
  intake === 'none'
    ? ['clinic', 'service', 'time', 'details']
    : ['clinic', 'service', 'intake', 'time', 'details'];

export const ROUTES = {
  clinic: '/book',
  service: (clinicId: string) => `/book/${clinicId}` as const,
  intake: '/book/intake',
  time: '/book/time',
  details: '/book/details',
  success: '/book/success',
} as const;
