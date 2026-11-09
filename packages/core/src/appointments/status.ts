import type { Actor, AppointmentStatus } from '../constants/status';
import { ACTIVE_STATUSES, SLOT_BLOCKING_STATUSES, STATUS_TRANSITIONS } from '../constants/status';

export const canTransition = (
  from: AppointmentStatus,
  to: AppointmentStatus,
  actor: Actor,
): boolean => STATUS_TRANSITIONS[from][to]?.includes(actor) ?? false;

/** Next statuses an actor may move an appointment to — drives UI buttons. */
export const availableTransitions = (from: AppointmentStatus, actor: Actor): AppointmentStatus[] =>
  (Object.keys(STATUS_TRANSITIONS[from]) as AppointmentStatus[]).filter((to) =>
    canTransition(from, to, actor),
  );

export const isActive = (status: AppointmentStatus): boolean => ACTIVE_STATUSES.includes(status);
export const blocksSlot = (status: AppointmentStatus): boolean =>
  SLOT_BLOCKING_STATUSES.includes(status);
