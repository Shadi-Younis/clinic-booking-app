import { SCHEDULING } from '../constants/app';
import type { BusyInterval } from '../types/appointment';
import type { DateKey, Minutes } from '../types/common';
import type { ClinicSettings } from '../types/settings';
import { addDays, overlaps, weekdayOf } from './time';

export interface SlotQuery {
  readonly date: DateKey;
  readonly durationMin: number;
  /** Busy intervals of the doctor on that date. */
  readonly busy: readonly BusyInterval[];
  readonly settings: Pick<ClinicSettings, 'openMin' | 'closeMin' | 'closedWeekdays'>;
  /** Current clinic-local date/time; slots before now + lead time are excluded. */
  readonly now: { readonly date: DateKey; readonly minutes: Minutes };
  readonly stepMin?: number;
  readonly leadTimeMin?: number;
}

export const isClosedDay = (
  date: DateKey,
  settings: Pick<ClinicSettings, 'closedWeekdays'>,
): boolean => settings.closedWeekdays.includes(weekdayOf(date));

/** Start times (minutes) at which a visit of `durationMin` fits. */
export function freeSlots(q: SlotQuery): Minutes[] {
  const step = q.stepMin ?? SCHEDULING.SLOT_STEP_MIN;
  const lead = q.leadTimeMin ?? SCHEDULING.MIN_LEAD_TIME_MIN;
  if (q.date < q.now.date || isClosedDay(q.date, q.settings)) return [];

  const earliest =
    q.date === q.now.date
      ? Math.ceil((q.now.minutes + lead) / step) * step
      : Number.NEGATIVE_INFINITY;

  const slots: Minutes[] = [];
  for (let t = q.settings.openMin; t + q.durationMin <= q.settings.closeMin; t += step) {
    if (t < earliest) continue;
    if (q.busy.some((b) => overlaps(t, t + q.durationMin, b.startMin, b.endMin))) continue;
    slots.push(t);
  }
  return slots;
}

/** True if the requested start fits — used by the server before writing a booking. */
export const isSlotAvailable = (q: SlotQuery, startMin: Minutes): boolean =>
  freeSlots(q).includes(startMin);

export interface NearestSlot {
  readonly doctorId: string;
  readonly date: DateKey;
  readonly startMin: Minutes;
}

/**
 * Earliest slot across several doctors, scanning day by day.
 * `busyFor` returns the busy intervals for a doctor on a date.
 */
export function nearestSlot(params: {
  readonly doctorIds: readonly string[];
  readonly durationMin: number;
  readonly settings: SlotQuery['settings'];
  readonly now: SlotQuery['now'];
  readonly busyFor: (doctorId: string, date: DateKey) => readonly BusyInterval[];
  readonly searchDays?: number;
}): NearestSlot | null {
  const days = params.searchDays ?? SCHEDULING.NEAREST_SEARCH_DAYS;
  for (let i = 0; i < days; i++) {
    const date = addDays(params.now.date, i);
    let best: NearestSlot | null = null;
    for (const doctorId of params.doctorIds) {
      const [first] = freeSlots({
        date,
        durationMin: params.durationMin,
        busy: params.busyFor(doctorId, date),
        settings: params.settings,
        now: params.now,
      });
      if (first !== undefined && (!best || first < best.startMin))
        best = { doctorId, date, startMin: first };
    }
    if (best) return best;
  }
  return null;
}

export type DayPart = 'morning' | 'afternoon' | 'evening';
export const dayPartOf = (m: Minutes): DayPart =>
  m < 12 * 60 ? 'morning' : m < 16 * 60 ? 'afternoon' : 'evening';
