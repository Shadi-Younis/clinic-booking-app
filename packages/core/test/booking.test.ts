import { describe, expect, it } from 'vitest';

import {
  availableTransitions,
  BookingRequestSchema,
  canTransition,
  computeFlags,
  createDefaultSettings,
  createIntake,
  DEFAULT_CATALOG,
  generateBookingCode,
  isIntakeComplete,
  normalizeIsraeliMobile,
  planBooking,
} from '../src';

describe('phone validation', () => {
  it.each([
    ['052-123-4567', '0521234567'],
    ['+972 52 123 4567', '0521234567'],
    ['972521234567', '0521234567'],
  ])('normalises %s', (input, expected) => expect(normalizeIsraeliMobile(input)).toBe(expected));

  it.each(['04-600-2020', '12345', '0521234'])('rejects %s', (input) =>
    expect(normalizeIsraeliMobile(input)).toBeNull(),
  );
});

describe('booking request', () => {
  const valid = {
    clinicId: 'dental',
    serviceId: 'pain',
    doctorId: 'd1',
    date: '2026-11-10',
    startMin: 600,
    patientName: '  Noa Cohen ',
    patientPhone: '052-123-4567',
    intake: { ...createIntake('pain'), swelling: 'no' },
  };

  it('accepts and normalises a valid request', () => {
    const parsed = BookingRequestSchema.parse(valid);
    expect(parsed.patientName).toBe('Noa Cohen');
    expect(parsed.patientPhone).toBe('0521234567');
    expect(parsed.note).toBe('');
  });

  it('rejects bad phone, short name and a tampered intake', () => {
    expect(BookingRequestSchema.safeParse({ ...valid, patientPhone: '123' }).success).toBe(false);
    expect(BookingRequestSchema.safeParse({ ...valid, patientName: 'a' }).success).toBe(false);
    expect(
      BookingRequestSchema.safeParse({ ...valid, intake: { ...valid.intake, level: 42 } }).success,
    ).toBe(false);
  });
});

describe('intake & triage', () => {
  it('requires safety answers before continuing', () => {
    const face = createIntake('face');
    expect(isIntakeComplete(face)).toBe(false);
    expect(isIntakeComplete({ ...face, pregnant: 'no', bloodThinners: 'no' })).toBe(true);
  });

  it('flags urgent pain and injectable safety answers', () => {
    expect(computeFlags({ ...createIntake('pain'), level: 8 }).urgent).toBe(true);
    expect(computeFlags({ ...createIntake('pain'), swelling: 'yes' }).urgent).toBe(true);
    const flags = computeFlags({ ...createIntake('face'), pregnant: 'yes', allergies: 'latex' });
    expect(flags.safety).toEqual(['pregnant', 'allergy']);
  });
});

describe('status transitions', () => {
  it('lets staff confirm and patients cancel, but not the other way round', () => {
    expect(canTransition('pending', 'confirmed', 'staff')).toBe(true);
    expect(canTransition('pending', 'confirmed', 'patient')).toBe(false);
    expect(canTransition('confirmed', 'cancelled', 'patient')).toBe(true);
    expect(canTransition('done', 'cancelled', 'staff')).toBe(false);
    expect(availableTransitions('arrived', 'staff')).toEqual(['done']);
  });

  it('generates readable booking codes', () => {
    expect(generateBookingCode()).toMatch(/^MR-[2-9A-HJKMNP-Z]{5}$/);
  });
});

describe('planBooking', () => {
  const settings = createDefaultSettings(DEFAULT_CATALOG);
  const now = { date: '2026-11-09', minutes: 8 * 60 };
  const request = BookingRequestSchema.parse({
    clinicId: 'aesthetics',
    serviceId: 'botox',
    doctorId: 'a1',
    date: '2026-11-10',
    startMin: 600,
    patientName: 'Noa',
    patientPhone: '0521234567',
    intake: { ...createIntake('face'), pregnant: 'no', bloodThinners: 'yes' },
  });

  it('accepts a valid booking and computes duration and flags', () => {
    const plan = planBooking(request, { catalog: DEFAULT_CATALOG, settings, busy: [], now });
    expect(plan).toEqual({
      ok: true,
      durationMin: 30,
      flags: { urgent: false, safety: ['bloodThinners'] },
    });
  });

  it('rejects taken slots, wrong doctors and disabled clinics', () => {
    const ctx = { catalog: DEFAULT_CATALOG, settings, now };
    expect(planBooking(request, { ...ctx, busy: [{ startMin: 590, endMin: 620 }] })).toEqual({
      ok: false,
      reason: 'slot_unavailable',
    });
    expect(planBooking({ ...request, doctorId: 'd1' }, { ...ctx, busy: [] })).toEqual({
      ok: false,
      reason: 'doctor_mismatch',
    });
    const off = {
      ...settings,
      clinics: {
        ...settings.clinics,
        aesthetics: { ...settings.clinics.aesthetics!, enabled: false },
      },
    };
    expect(planBooking(request, { ...ctx, settings: off, busy: [] })).toEqual({
      ok: false,
      reason: 'clinic_unavailable',
    });
    expect(planBooking({ ...request, date: '2026-12-30' }, { ...ctx, busy: [] })).toEqual({
      ok: false,
      reason: 'outside_horizon',
    });
  });
});
