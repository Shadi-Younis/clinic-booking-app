import { describe, expect, it } from 'vitest';

import { addDays, clinicNow, freeSlots, nearestSlot, weekdayOf } from '../src';

const settings = { openMin: 9 * 60, closeMin: 12 * 60, closedWeekdays: [5] as const };
const MONDAY = '2026-11-09';

describe('time helpers', () => {
  it('does calendar arithmetic across month ends', () => {
    expect(addDays('2026-11-30', 1)).toBe('2026-12-01');
    expect(addDays('2026-01-01', -1)).toBe('2025-12-31');
  });
  it('knows weekdays', () => {
    expect(weekdayOf(MONDAY)).toBe(1);
    expect(weekdayOf('2026-11-13')).toBe(5);
  });
  it('reads the clock in the clinic time zone', () => {
    // 22:30 UTC on Nov 9 is 00:30 on Nov 10 in Jerusalem (UTC+2)
    expect(clinicNow(new Date('2026-11-09T22:30:00Z'))).toEqual({
      date: '2026-11-10',
      minutes: 30,
    });
  });
});

describe('freeSlots', () => {
  const now = { date: '2026-11-08', minutes: 8 * 60 };

  it('returns every step that fits within opening hours', () => {
    const slots = freeSlots({ date: MONDAY, durationMin: 30, busy: [], settings, now });
    expect(slots[0]).toBe(540);
    expect(slots.at(-1)).toBe(690);
    expect(slots).toHaveLength(11);
  });

  it('skips slots that overlap busy intervals', () => {
    const slots = freeSlots({
      date: MONDAY,
      durationMin: 30,
      busy: [{ startMin: 600, endMin: 645 }],
      settings,
      now,
    });
    expect(slots).not.toContain(585);
    expect(slots).not.toContain(630);
    expect(slots).toContain(570);
    expect(slots).toContain(645);
  });

  it('respects lead time on the same day and returns nothing for past days and closed days', () => {
    const today = freeSlots({
      date: MONDAY,
      durationMin: 30,
      busy: [],
      settings,
      now: { date: MONDAY, minutes: 600 },
    });
    expect(today[0]).toBe(630); // 10:00 + 20 min lead → rounded up to 10:30
    expect(freeSlots({ date: '2026-11-07', durationMin: 30, busy: [], settings, now })).toEqual([]);
    expect(freeSlots({ date: '2026-11-13', durationMin: 30, busy: [], settings, now })).toEqual([]);
  });
});

describe('nearestSlot', () => {
  it('picks the earliest start across doctors', () => {
    const result = nearestSlot({
      doctorIds: ['a', 'b'],
      durationMin: 30,
      settings,
      now: { date: MONDAY, minutes: 7 * 60 },
      busyFor: (doctor) =>
        doctor === 'a' ? [{ startMin: 540, endMin: 720 }] : [{ startMin: 540, endMin: 600 }],
    });
    expect(result).toEqual({ doctorId: 'b', date: MONDAY, startMin: 600 });
  });

  it('moves to the next day when today is full', () => {
    const result = nearestSlot({
      doctorIds: ['a'],
      durationMin: 30,
      settings,
      now: { date: MONDAY, minutes: 11 * 60 + 50 },
      busyFor: () => [],
    });
    expect(result?.date).toBe('2026-11-10');
  });
});
