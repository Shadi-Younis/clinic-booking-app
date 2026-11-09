import { z } from 'zod';

import { LIMITS } from '../constants/app';
import { IntakeSchema } from '../intake/schemas';
import { isDateKey } from '../scheduling/time';
import { normalizeIsraeliMobile } from '../validation/phone';

/**
 * What a patient sends to book. Validated on the device (for instant feedback)
 * and again by the `createBooking` Cloud Function (the source of truth).
 * Duration, flags, status and code are always computed server-side.
 */
export const BookingRequestSchema = z.object({
  clinicId: z.string().min(1).max(40),
  serviceId: z.string().min(1).max(40),
  doctorId: z.string().min(1).max(40),
  date: z.string().refine(isDateKey, { message: 'invalid_date' }),
  startMin: z
    .number()
    .int()
    .min(0)
    .max(24 * 60),
  patientName: z
    .string()
    .trim()
    .min(LIMITS.NAME_MIN, { message: 'name_too_short' })
    .max(LIMITS.NAME_MAX),
  patientPhone: z.string().transform((v, ctx) => {
    const normalized = normalizeIsraeliMobile(v);
    if (!normalized) {
      ctx.addIssue({ code: 'custom', message: 'invalid_phone' });
      return z.NEVER;
    }
    return normalized;
  }),
  intake: IntakeSchema,
  note: z.string().trim().max(LIMITS.NOTE_MAX).default(''),
});

export type BookingRequestInput = z.input<typeof BookingRequestSchema>;
export type BookingRequest = z.output<typeof BookingRequestSchema>;

export const CancelRequestSchema = z.object({ appointmentId: z.string().min(1).max(64) });

const CODE_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

/** Human-friendly booking code without ambiguous characters (0/O, 1/I/L). */
export function generateBookingCode(prefix = 'MR', random: () => number = Math.random): string {
  let body = '';
  for (let i = 0; i < 5; i++) body += CODE_ALPHABET[Math.floor(random() * CODE_ALPHABET.length)];
  return `${prefix}-${body}`;
}
