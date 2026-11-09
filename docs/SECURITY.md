# Security & privacy

This app handles health information. The design assumes the client is untrusted.

## Principles

1. **Clients never write appointments.** Firestore rules deny all client writes to `appointments` and `availability`. Booking, cancelling and status changes go through Cloud Functions, which re-validate input with the same Zod schemas and business rules the app uses.
2. **Least visibility.** Patients read only their own appointments. Free/busy time is published in `availability` documents that contain no names, phones or answers.
3. **Roles in custom claims.** `role` (`patient` | `staff` | `admin`) is an Auth custom claim set only by the `setUserRole` function (admins only). Users cannot edit their own role; the `users` rules reject a `role` field.
4. **Deny by default.** A catch-all rule denies anything not explicitly allowed.
5. **Validated reads.** Firestore documents are parsed through converters before reaching the UI.
6. **Data residency.** Firestore and Functions run in `me-west1` (Tel Aviv).

## Secrets

- No secrets in the repository. `.gitignore` blocks `.env*` (except `.env.example`), service accounts, keystores and signing keys.
- `EXPO_PUBLIC_*` values ship inside the app — only put public identifiers there (the Firebase web config is public by design; access is enforced by rules).
- CI and deployments receive credentials from GitHub Actions secrets, never from files.

## Bootstrapping the first admin

Run once with the Admin SDK from a trusted machine (not from the app):

```ts
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
initializeApp({ credential: applicationDefault() });
await getAuth().setCustomUserClaims('<owner uid>', { role: 'admin' });
```

After that, admins promote staff through `setUserRole`.

## Before going live

- [ ] Enable **App Check** (Play Integrity / App Attest) and set `enforceAppCheck: true` on callable functions.
- [ ] Patient sign-in with phone number (OTP) via Firebase Auth.
- [ ] Privacy policy and consent screen for health data (Israeli Privacy Protection Law, Amendment 13).
- [ ] Firestore backups (PITR) and monitoring alerts.
- [ ] Rate limiting on `createBooking` per user.
