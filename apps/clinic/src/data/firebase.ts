import type { Catalog } from '@clinic/core';
import { FIREBASE_REGION } from '@clinic/core';
import type { Repositories } from '@clinic/data';
import { createFirebaseRepositories } from '@clinic/data/firebase';
import { initializeApp } from 'firebase/app';
import {
  connectAuthEmulator,
  getAuth,
  onIdTokenChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';
import { connectFunctionsEmulator, getFunctions } from 'firebase/functions';

import type { DashboardEnv } from './env';
import type { StaffAuth } from './staffAuth';

export function createFirebaseDashboard(
  config: Extract<DashboardEnv, { backend: 'firebase' }>,
  catalog: Catalog,
): { repos: Repositories; auth: StaffAuth } {
  const app = initializeApp(config.firebase);
  const auth = getAuth(app);
  const firestore = getFirestore(app);
  const functions = getFunctions(app, FIREBASE_REGION);
  if (config.useEmulators) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    connectFirestoreEmulator(firestore, '127.0.0.1', 8080);
    connectFunctionsEmulator(functions, '127.0.0.1', 5001);
  }

  const staffAuth: StaffAuth = {
    onChange: (listener) => {
      listener({ status: 'loading' });
      return onIdTokenChanged(auth, async (user) => {
        if (!user) return listener({ status: 'signedOut' });
        const token = await user.getIdTokenResult();
        const role = token.claims.role;
        listener({
          status: 'signedIn',
          email: user.email,
          isStaff: role === 'staff' || role === 'admin',
        });
      });
    },
    signIn: async (email, password) => {
      await signInWithEmailAndPassword(auth, email, password);
    },
    signOut: () => signOut(auth),
  };

  return {
    repos: createFirebaseRepositories({ auth, firestore, functions }, catalog),
    auth: staffAuth,
  };
}
