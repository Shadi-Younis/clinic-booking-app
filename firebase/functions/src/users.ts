import { ROLES } from '@clinic/core';
import { getAuth } from 'firebase-admin/auth';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { z } from 'zod';

import { reject, requireAuth } from './context';

const RoleRequestSchema = z.object({ uid: z.string().min(1).max(128), role: z.enum(ROLES) });

/**
 * setUserRole — admins grant staff/admin access. Roles live in Auth custom
 * claims, which security rules read; users can never set their own role.
 * Bootstrap the first admin once with the Admin SDK (see docs/SECURITY.md).
 */
export const setUserRole = onCall(async (request) => {
  const caller = requireAuth(request);
  if (caller.role !== 'admin') throw new HttpsError('permission-denied', 'Admins only');
  const parsed = RoleRequestSchema.safeParse(request.data);
  if (!parsed.success) throw reject('invalid_request', 'invalid-argument');
  await getAuth().setCustomUserClaims(parsed.data.uid, { role: parsed.data.role });
});
