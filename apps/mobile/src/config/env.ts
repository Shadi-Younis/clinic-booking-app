import { z } from 'zod';

/**
 * Runtime configuration from EXPO_PUBLIC_* variables (see .env.example).
 * Validated once at startup so a misconfigured build fails loudly.
 *
 * Note: Firebase web config values are identifiers, not secrets — access is
 * protected by Security Rules and App Check, never by hiding these values.
 * Never put real secrets in EXPO_PUBLIC_* variables; they ship in the app.
 */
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

export type AppEnv = z.infer<typeof EnvSchema>;

function readEnv(): AppEnv {
  const backend = process.env.EXPO_PUBLIC_DATA_BACKEND ?? 'memory';
  return EnvSchema.parse(
    backend === 'firebase'
      ? {
          backend,
          firebase: {
            apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
            authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
            projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
            storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
            messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
            appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
          },
          useEmulators: process.env.EXPO_PUBLIC_USE_EMULATORS === 'true',
        }
      : { backend },
  );
}

export const env: AppEnv = readEnv();
