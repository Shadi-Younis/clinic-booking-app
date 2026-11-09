import { addDays, clinicNow, createIntake, DEFAULT_CATALOG } from '@clinic/core';
import { describe, expect, it } from 'vitest';

import { DataError } from '../src';
import { createMemoryRepositories } from '../src/memory';

const tomorrow = addDays(clinicNow().date, 1);
const nextOpenDay =
  new Date(`${tomorrow}T12:00:00Z`).getUTCDay() === 5 ? addDays(tomorrow, 1) : tomorrow;

const request = {
  clinicId: 'dental',
  serviceId: 'pain',
  doctorId: 'd1',
  date: nextOpenDay,
  startMin: 600,
  patientName: 'Noa Cohen',
  patientPhone: '052-123-4567',
  intake: { ...createIntake('pain'), swelling: 'yes' as const },
};

describe('memory backend', () => {
  it('books, exposes busy time, and blocks double booking', async () => {
    const repos = createMemoryRepositories({ catalog: DEFAULT_CATALOG });
    const appt = await repos.booking.create(request);
    expect(appt.status).toBe('pending');
    expect(appt.flags.urgent).toBe(true);
    expect(appt.patient.phone).toBe('0521234567');

    let busy = new Map();
    repos.availability.subscribeRange(
      { doctorIds: ['d1'], from: nextOpenDay, to: nextOpenDay },
      (m) => (busy = new Map(m)),
    );
    expect([...busy.values()][0]).toEqual([{ startMin: 600, endMin: 630 }]);

    await expect(repos.booking.create({ ...request, startMin: 615 })).rejects.toEqual(
      new DataError('slot_unavailable'),
    );
  });

  it('lets the patient cancel and staff confirm only valid transitions', async () => {
    const repos = createMemoryRepositories({ catalog: DEFAULT_CATALOG });
    const appt = await repos.booking.create(request);
    await repos.staffAppointments.updateStatus(appt.id, 'confirmed');
    await expect(repos.staffAppointments.updateStatus(appt.id, 'done')).rejects.toBeInstanceOf(
      DataError,
    );
    await repos.booking.cancel(appt.id);
    let mine: { status: string }[] = [];
    repos.patientAppointments.subscribeMine((list) => (mine = list));
    expect(mine[0]?.status).toBe('cancelled');
  });
});

describe('front desk', () => {
  it('books on behalf of a patient as confirmed, keyed by phone, and keeps slot rules', async () => {
    const repos = createMemoryRepositories({ catalog: DEFAULT_CATALOG });
    const appt = await repos.staffAppointments.createDeskBooking({ ...request, startMin: 660 });
    expect(appt.source).toBe('desk');
    expect(appt.status).toBe('confirmed');
    expect(appt.patient.uid).toBe('desk:0521234567');
    await expect(repos.booking.create({ ...request, startMin: 660 })).rejects.toEqual(
      new DataError('slot_unavailable'),
    );
  });
});
