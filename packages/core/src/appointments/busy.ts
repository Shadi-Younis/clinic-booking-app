import type { Appointment, BusyInterval } from '../types/appointment';
import type { DateKey } from '../types/common';
import { blocksSlot } from './status';

/** Reduce appointments to anonymous busy intervals for one doctor and date. */
export const busyIntervals = (
  appointments: readonly Appointment[],
  doctorId: string,
  date: DateKey,
): BusyInterval[] =>
  appointments
    .filter((a) => a.doctorId === doctorId && a.date === date && blocksSlot(a.status))
    .map((a) => ({ startMin: a.startMin, endMin: a.startMin + a.durationMin }))
    .sort((x, y) => x.startMin - y.startMin);

export const sortByTime = <T extends Pick<Appointment, 'date' | 'startMin'>>(
  list: readonly T[],
): T[] => [...list].sort((a, b) => a.date.localeCompare(b.date) || a.startMin - b.startMin);
