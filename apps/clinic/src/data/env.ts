import { z } from 'zod';

/** VITE_* values are public (bundled into the page). Never put secrets here. */
const EnvSchema = z.discriminatedUnion('backend', [
  z.object({ backend: z.literal('memory') }),
  z.object({
    backend: z.literal('firebase'),
    firebase: z.object({
      apiKey: z.string().min(1),
      authDomain: z.string().min(1),
      projectId: z.string().min(1),
      storageBucket: z.string().optional(),
      messagingSenderId: z.string().optional(),
      appId: z.string().min(1),
    }),
    useEmulators: z.boolean(),
  }),
]);

export type DashboardEnv = z.infer<typeof EnvSchema>;

const e = import.meta.env;
export const env: DashboardEnv = EnvSchema.parse(
  (e.VITE_DATA_BACKEND ?? 'memory') === 'firebase'
    ? {
        backend: 'firebase',
        firebase: {
          apiKey: e.VITE_FIREBASE_API_KEY,
          authDomain: e.VITE_FIREBASE_AUTH_DOMAIN,
          projectId: e.VITE_FIREBASE_PROJECT_ID,
          storageBucket: e.VITE_FIREBASE_STORAGE_BUCKET,
          messagingSenderId: e.VITE_FIREBASE_MESSAGING_SENDER_ID,
          appId: e.VITE_FIREBASE_APP_ID,
        },
        useEmulators: e.VITE_USE_EMULATORS === 'true',
      }
    : { backend: 'memory' },
);
