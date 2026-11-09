import type { DateKey, Intake, IntakeKind, Minutes } from '@clinic/core';
import { createIntake } from '@clinic/core';
import { create } from 'zustand';

/**
 * Booking wizard state. Lives outside React screens so each step is its own
 * route (native back gestures, deep links) while sharing one draft.
 */
export interface BookingDraft {
  clinicId: string | null;
  serviceId: string | null;
  intake: Intake;
  doctorId: string | null;
  date: DateKey | null;
  startMin: Minutes | null;
  patientName: string;
  patientPhone: string;
  note: string;
  lastBookingId: string | null;
}

interface BookingActions {
  start(params?: {
    clinicId?: string;
    serviceId?: string;
    intakeKind?: IntakeKind;
    name?: string;
    phone?: string;
  }): void;
  selectClinic(clinicId: string): void;
  selectService(serviceId: string, intakeKind: IntakeKind): void;
  setIntake(intake: Intake): void;
  selectDoctor(doctorId: string): void;
  selectDate(date: DateKey): void;
  selectSlot(slot: { doctorId: string; date: DateKey; startMin: Minutes }): void;
  setDetails(patch: Partial<Pick<BookingDraft, 'patientName' | 'patientPhone' | 'note'>>): void;
  completed(bookingId: string): void;
}

const EMPTY: BookingDraft = {
  clinicId: null,
  serviceId: null,
  intake: createIntake('none'),
  doctorId: null,
  date: null,
  startMin: null,
  patientName: '',
  patientPhone: '',
  note: '',
  lastBookingId: null,
};

const clearSchedule = { doctorId: null, date: null, startMin: null } as const;

export const useBooking = create<BookingDraft & BookingActions>((set) => ({
  ...EMPTY,
  start: (p = {}) =>
    set((s) => ({
      ...EMPTY,
      patientName: p.name ?? s.patientName,
      patientPhone: p.phone ?? s.patientPhone,
      clinicId: p.clinicId ?? null,
      serviceId: p.serviceId ?? null,
      intake: createIntake(p.intakeKind ?? 'none'),
    })),
  selectClinic: (clinicId) =>
    set({ clinicId, serviceId: null, intake: createIntake('none'), ...clearSchedule }),
  selectService: (serviceId, intakeKind) =>
    set({ serviceId, intake: createIntake(intakeKind), ...clearSchedule }),
  setIntake: (intake) => set({ intake }),
  selectDoctor: (doctorId) => set({ doctorId, startMin: null }),
  selectDate: (date) => set({ date, startMin: null }),
  selectSlot: (slot) => set({ ...slot }),
  setDetails: (patch) => set(patch),
  completed: (bookingId) => set({ lastBookingId: bookingId, ...clearSchedule }),
}));
