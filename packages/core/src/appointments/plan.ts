import { SCHEDULING } from '../constants/app';
import { activeServices, isClinicEnabled, serviceDuration } from '../catalog/settings';
import { findClinic } from '../catalog/lookup';
import { isIntakeComplete } from '../intake/schemas';
import { addDays } from '../scheduling/time';
import { isSlotAvailable } from '../scheduling/slots';
import { computeFlags } from '../triage/triage';
import type { AppointmentFlags, BusyInterval } from '../types/appointment';
import type { Catalog } from '../types/catalog';
import type { DateKey, Minutes } from '../types/common';
import type { ClinicSettings } from '../types/settings';
import type { BookingRequest } from './booking';

export type BookingRejection =
  | 'clinic_unavailable'
  | 'service_unavailable'
  | 'doctor_mismatch'
  | 'intake_mismatch'
  | 'intake_incomplete'
  | 'outside_horizon'
  | 'slot_unavailable';

export type BookingPlan =
  | { readonly ok: true; readonly durationMin: number; readonly flags: AppointmentFlags }
  | { readonly ok: false; readonly reason: BookingRejection };

/**
 * Every business rule for accepting a booking, in one pure function.
 * Used by the Cloud Function (authoritative) and the in-memory demo backend,
 * so both behave identically.
 */
export function planBooking(
  request: BookingRequest,
  ctx: {
    readonly catalog: Catalog;
    readonly settings: ClinicSettings;
    /** Busy intervals of the requested doctor on the requested date. */
    readonly busy: readonly BusyInterval[];
    readonly now: { readonly date: DateKey; readonly minutes: Minutes };
  },
): BookingPlan {
  const clinic = findClinic(ctx.catalog, request.clinicId);
  if (!clinic || !isClinicEnabled(ctx.settings, clinic.id))
    return { ok: false, reason: 'clinic_unavailable' };

  const service = activeServices(ctx.settings, clinic).find((s) => s.id === request.serviceId);
  if (!service) return { ok: false, reason: 'service_unavailable' };

  if (!clinic.doctors.some((d) => d.id === request.doctorId))
    return { ok: false, reason: 'doctor_mismatch' };
  if (request.intake.kind !== service.intake) return { ok: false, reason: 'intake_mismatch' };
  if (!isIntakeComplete(request.intake)) return { ok: false, reason: 'intake_incomplete' };

  const lastBookable = addDays(ctx.now.date, SCHEDULING.BOOKING_HORIZON_DAYS - 1);
  if (request.date < ctx.now.date || request.date > lastBookable)
    return { ok: false, reason: 'outside_horizon' };

  const durationMin = serviceDuration(ctx.settings, clinic, service);
  const available = isSlotAvailable(
    { date: request.date, durationMin, busy: ctx.busy, settings: ctx.settings, now: ctx.now },
    request.startMin,
  );
  if (!available) return { ok: false, reason: 'slot_unavailable' };

  return { ok: true, durationMin, flags: computeFlags(request.intake) };
}
