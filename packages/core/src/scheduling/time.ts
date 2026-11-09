import { CLINIC_TIME_ZONE } from '../constants/app';
import type { DateKey, Minutes, Weekday } from '../types/common';

const pad = (n: number): string => String(n).padStart(2, '0');

const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;
export const isDateKey = (value: string): boolean => DATE_KEY_RE.test(value);

/** Build a DateKey from calendar parts (month is 1-based). */
export const toDateKey = (year: number, month: number, day: number): DateKey =>
  `${year}-${pad(month)}-${pad(day)}`;

export function parseDateKey(key: DateKey): { year: number; month: number; day: number } {
  const [year, month, day] = key.split('-').map(Number);
  if (!year || !month || !day) throw new Error(`Invalid DateKey "${key}"`);
  return { year, month, day };
}

/** Pure calendar arithmetic — independent of the device's time zone. */
export function addDays(key: DateKey, days: number): DateKey {
  const { year, month, day } = parseDateKey(key);
  const d = new Date(Date.UTC(year, month - 1, day + days));
  return toDateKey(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
}

export function weekdayOf(key: DateKey): Weekday {
  const { year, month, day } = parseDateKey(key);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay() as Weekday;
}

/** Current date and minute-of-day in the clinic's time zone. */
export function clinicNow(
  now: Date = new Date(),
  timeZone: string = CLINIC_TIME_ZONE,
): { date: DateKey; minutes: Minutes } {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);
  return {
    date: toDateKey(get('year'), get('month'), get('day')),
    minutes: get('hour') * 60 + get('minute'),
  };
}

/** `570` → `"09:30"` (24h, used for storage keys and Hebrew display). */
export const minutesToHHMM = (m: Minutes): string => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;

export const overlaps = (aStart: number, aEnd: number, bStart: number, bEnd: number): boolean =>
  aStart < bEnd && bStart < aEnd;

export function dateRange(from: DateKey, days: number): DateKey[] {
  return Array.from({ length: days }, (_, i) => addDays(from, i));
}
