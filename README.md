# Clinic Booking App

Appointment booking platform for a multi-specialty clinic — **dental**, **weight & nutrition** and **aesthetics** (botox / fillers) — in **Arabic, Hebrew and English**.

| Part                        | Path            | Stack                                            |
| --------------------------- | --------------- | ------------------------------------------------ |
| Patient app (iOS + Android) | `apps/mobile`   | Expo SDK 58, React Native, Expo Router           |
| Domain logic (shared)       | `packages/core` | TypeScript, Zod                                  |
| Data access (shared)        | `packages/data` | Repository ports · in-memory demo · Firebase     |
| Backend                     | `firebase`      | Firestore, Cloud Functions (Tel Aviv `me-west1`) |
| Clinic dashboard (web)      | _next phase_    | —                                                |

## Quick start

```bash
npx npm@11 install          # npm 11 is required (npm 10 has a workspace bug)
npm run check               # format · lint · typecheck · tests
npm run mobile              # start the patient app (Expo)
npm run dashboard           # start the clinic dashboard (http://localhost:5173)
```

The app runs **without Firebase** by default: `EXPO_PUBLIC_DATA_BACKEND=memory` gives a fully working demo backend with realistic data. To use Firebase, copy `apps/mobile/.env.example` to `apps/mobile/.env.local` and fill in the web config.

Native modules (SVG, haptics, async storage) need a **development build** rather than Expo Go: `npx eas-cli@latest build --profile development`.

## What's in the patient app

- Book in a few taps: clinic → treatment → a short questionnaire → doctor/day/time → confirm.
- **Questionnaires per treatment** (intake modules): interactive tooth chart and pain scale for dental pain, weight/height with live BMI for slimming, treatment areas and **mandatory safety questions** (pregnancy, blood thinners, allergies) for injectables.
- **Triage**: severe pain or swelling is flagged urgent and offered the earliest slot; safety answers are flagged for the doctor.
- "My visits": upcoming and past appointments, cancellation with confirmation.
- Full RTL support; language switch in the app; fonts per script.

## What's in the clinic dashboard

- **Today**: week strip, KPIs (visits, awaiting confirmation, clinical alerts, utilisation), filter by clinic, a live timeline per doctor with a "now" line.
- **Awaiting confirmation** with one-click confirm/decline, and **clinical alerts** (severe pain, swelling, pregnancy, blood thinners, allergies) before the visit.
- **Visit drawer**: patient details, tooth chart, pain scale, questionnaire answers, and only the status actions allowed for staff.
- **Front-desk booking** for phone calls and walk-ins (confirmed immediately, safety questions still required).
- **All visits** with search by name, phone or booking number.
- **Settings**: clinic name, hours, days off, and on/off + duration per clinic and per treatment — applied to the patient app instantly.
- Toast when a new booking arrives from the patient app. Staff sign-in (Firebase Auth + `staff`/`admin` role) when the Firebase backend is used.

## Modularity

| To…                                                                      | Change                                                                                                                               |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| Add a clinic, doctor or treatment                                        | `packages/core/src/catalog/default-catalog.ts`                                                                                       |
| Switch a clinic/treatment on or off, change durations, hours or days off | `ClinicSettings` (from the dashboard at runtime — no release needed)                                                                 |
| Add a new questionnaire                                                  | schema in `packages/core/src/intake/schemas.ts` + form in `apps/mobile/src/features/booking/intake/` + one line in its `registry.ts` |
| Change a business rule (lead time, horizon, triage threshold…)           | `packages/core/src/constants/`                                                                                                       |
| Swap the backend                                                         | `packages/data` — screens only use the ports                                                                                         |

## Sharing a demo

- `npm run demo` writes two self-contained files to `demo/` (patient app and clinic dashboard) that open in any browser without a server — handy to send to a clinic.
- The **Demo site** workflow publishes the same two pages to GitHub Pages (enable Pages with source "GitHub Actions" first).
- Every push that touches the app builds an installable Android APK, attached to the `android-preview` release.

Logo sources are in `docs/brand/`; the mark's geometry lives in `packages/core/src/constants/brand.ts`.

## Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — layers, data model, booking flow
- [docs/SECURITY.md](docs/SECURITY.md) — security model, roles, privacy
- [docs/FIREBASE_SETUP.md](docs/FIREBASE_SETUP.md) — connecting a Firebase project
