import type { BookingRejection } from '@clinic/core';

export type DataErrorCode =
  | BookingRejection
  | 'invalid_request'
  | 'unauthenticated'
  | 'permission_denied'
  | 'not_found'
  | 'transition_not_allowed'
  | 'unavailable'
  | 'unknown';

/** The only error type screens need to handle — mapped from any backend. */
export class DataError extends Error {
  constructor(
    readonly code: DataErrorCode,
    message?: string,
  ) {
    super(message ?? code);
    this.name = 'DataError';
  }
}

export const isDataError = (e: unknown): e is DataError => e instanceof DataError;
