# Connecting Firebase

1. Create a project in the Firebase console (Blaze plan — required for Cloud Functions and phone auth).
2. Create the Firestore database in **`me-west1` (Tel Aviv)**. This cannot be changed later.
3. Enable Authentication → Phone (patients) and Email/Password (staff).
4. Register a **Web app** and copy its config into `apps/mobile/.env.local` (see `.env.example`), with `EXPO_PUBLIC_DATA_BACKEND=firebase`.
5. Register the iOS (`com.miraclinic.app`) and Android (`com.miraclinic.app`) apps when moving to native Firebase SDKs.
6. Deploy rules, indexes and functions:

```bash
cd firebase
cp .firebaserc.example .firebaserc     # set your project id
npx firebase-tools@latest deploy --only firestore,functions
```

7. Make the clinic owner an admin (see `SECURITY.md`).

## Local development with emulators

```bash
cd firebase/functions && npm run serve        # Auth, Firestore, Functions emulators
# in apps/mobile/.env.local: EXPO_PUBLIC_DATA_BACKEND=firebase and EXPO_PUBLIC_USE_EMULATORS=true
```
