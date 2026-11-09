import type { ClinicSettings, Role } from '@clinic/core';
import { COLLECTIONS, createDefaultSettings, DEFAULT_CATALOG, SETTINGS_DOC_ID } from '@clinic/core';
import { getFirestore } from 'firebase-admin/firestore';
import type { CallableRequest } from 'firebase-functions/v2/https';
import { HttpsError } from 'firebase-functions/v2/https';

export const catalog = DEFAULT_CATALOG;
export const db = () => getFirestore();

export function requireAuth(request: CallableRequest): { uid: string; role: Role } {
  if (!request.auth) throw new HttpsError('unauthenticated', 'Sign in required');
  const claim = request.auth.token.role;
  const role: Role = claim === 'admin' || claim === 'staff' ? claim : 'patient';
  return { uid: request.auth.uid, role };
}

export function requireStaff(request: CallableRequest): { uid: string; role: Role } {
  const user = requireAuth(request);
  if (user.role === 'patient') throw new HttpsError('permission-denied', 'Staff only');
  return user;
}

/** Business-rule rejections carry a machine-readable reason the app translates. */
export const reject = (
  reason: string,
  code: 'failed-precondition' | 'invalid-argument' = 'failed-precondition',
) => new HttpsError(code, reason, { reason });

export async function loadSettings(): Promise<ClinicSettings> {
  const defaults = createDefaultSettings(catalog);
  const snap = await db().collection(COLLECTIONS.SETTINGS).doc(SETTINGS_DOC_ID).get();
  return snap.exists ? { ...defaults, ...(snap.data() as Partial<ClinicSettings>) } : defaults;
}
