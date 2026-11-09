import type { DateKey } from '@clinic/core';
import { availabilityDocId, blocksSlot, COLLECTIONS } from '@clinic/core';
import type { Transaction } from 'firebase-admin/firestore';
import { FieldValue } from 'firebase-admin/firestore';

import { db } from './context';

/**
 * Availability documents mirror each doctor's busy time per day without any
 * patient data, so patients can see free slots without reading appointments.
 * They are always recomputed from the appointments inside a transaction, so
 * they can never drift.
 */
export async function readBusy(tx: Transaction, doctorId: string, date: DateKey) {
  const snap = await tx.get(
    db()
      .collection(COLLECTIONS.APPOINTMENTS)
      .where('doctorId', '==', doctorId)
      .where('date', '==', date),
  );
  return snap.docs
    .map((d) => d.data())
    .filter((a) => blocksSlot(a.status))
    .map((a) => ({
      startMin: a.startMin as number,
      endMin: (a.startMin as number) + (a.durationMin as number),
    }))
    .sort((x, y) => x.startMin - y.startMin);
}

export function writeBusy(
  tx: Transaction,
  doctorId: string,
  date: DateKey,
  busy: { startMin: number; endMin: number }[],
): void {
  tx.set(db().collection(COLLECTIONS.AVAILABILITY).doc(availabilityDocId(doctorId, date)), {
    doctorId,
    date,
    busy,
    updatedAt: FieldValue.serverTimestamp(),
  });
}
