import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Catalog } from '@clinic/core';
import { FIREBASE_REGION } from '@clinic/core';
import type { Repositories } from '@clinic/data';
import { createFirebaseRepositories } from '@clinic/data/firebase';
import { getApp, getApps, initializeApp } from 'firebase/app';
import * as FirebaseAuth from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';
import { connectFunctionsEmulator, getFunctions } from 'firebase/functions';
import { Platform } from 'react-native';

import type { AppEnv } from '@/config/env';

type FirebaseEnv = Extract<AppEnv, { backend: 'firebase' }>;

/**
 * `getReactNativePersistence` only exists in Firebase's React Native build,
 * so it is looked up at runtime instead of imported (web builds lack it).
 */
function createAuth(app: ReturnType<typeof getApp>): FirebaseAuth.Auth {
  if (Platform.OS === 'web') return FirebaseAuth.getAuth(app);
  const rn = (
    FirebaseAuth as unknown as {
      getReactNativePersistence?: (storage: typeof AsyncStorage) => FirebaseAuth.Persistence;
    }
  ).getReactNativePersistence;
  return FirebaseAuth.initializeAuth(app, rn ? { persistence: rn(AsyncStorage) } : {});
}

export function createFirebaseBackend(config: FirebaseEnv, catalog: Catalog): Repositories {
  const app = getApps().length ? getApp() : initializeApp(config.firebase);
  const auth = createAuth(app);
  const firestore = getFirestore(app);
  const functions = getFunctions(app, FIREBASE_REGION);

  if (config.useEmulators) {
    const host = Platform.OS === 'android' ? '10.0.2.2' : '127.0.0.1';
    FirebaseAuth.connectAuthEmulator(auth, `http://${host}:9099`, { disableWarnings: true });
    connectFirestoreEmulator(firestore, host, 8080);
    connectFunctionsEmulator(functions, host, 5001);
  }

  return createFirebaseRepositories({ auth, firestore, functions }, catalog);
}
