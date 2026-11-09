# Architecture

```
apps/mobile ─┐                    ┌─ memory backend (demo, tests)
             ├─> @clinic/data ────┤
(dashboard) ─┘     (ports)        └─ Firebase backend ──> Firestore (read)
                                                       └─> Cloud Functions (write)
        everything above ──> @clinic/core (pure rules)  <── firebase/functions
```

## Layers

**`@clinic/core`** — no React, no Firebase. Holds everything that must behave identically on the phone and on the server:

| Module          | Responsibility                                                                                         |
| --------------- | ------------------------------------------------------------------------------------------------------ |
| `constants/`    | Platform rules: slot step, booking horizon, lead time, statuses, transitions, collection names, region |
| `catalog/`      | Clinics, doctors, treatments (the modules) and runtime `ClinicSettings` helpers                        |
| `intake/`       | Zod schemas for each questionnaire, option keys + translated labels, BMI                               |
| `triage/`       | Urgent / safety flags derived from answers                                                             |
| `scheduling/`   | Time-zone-safe date keys, free slots, nearest slot                                                     |
| `appointments/` | Booking request schema, `planBooking` (all acceptance rules), status transitions, busy intervals       |
| `i18n/`         | Arabic (reference), Hebrew and English dictionaries; date/time formatting per locale                   |
| `validation/`   | Israeli mobile number normalisation                                                                    |

**`@clinic/data`** — `ports.ts` defines what apps need (`SettingsRepository`, `AvailabilityRepository`, `PatientAppointmentsRepository`, `StaffAppointmentsRepository`, `BookingService`, `SessionPort`). Two implementations:

- `memory/` — complete in-process backend, seeded with demo data, enforcing the same rules through `planBooking`.
- `firebase/` — Firestore listeners for reads (validated through converters) and callable functions for every write.

**`apps/clinic`** — the dashboard (Vite + React). `src/views` are the three pages (hash routes `#today`, `#visits`, `#modules`), `src/features` holds the timeline, panels, drawer and the front-desk booking dialog, `src/data` picks the backend (the Firebase SDK is code-split and only loaded when used) and handles staff sign-in.

**`apps/mobile`** — Expo Router screens under `src/app`, features under `src/features`, shared UI under `src/components`, design tokens under `src/theme`. Screens never import Firebase.

## Data model (Firestore)

| Collection                       | Contents                                                                                                | Who reads                   | Who writes                  |
| -------------------------------- | ------------------------------------------------------------------------------------------------------- | --------------------------- | --------------------------- |
| `appointments/{id}`              | clinic, service, doctor, date, start, duration, status, patient {uid, name, phone}, intake, flags, code | the patient (own) and staff | Cloud Functions only        |
| `availability/{doctorId}_{date}` | busy intervals only — **no patient data**                                                               | signed-in users             | Cloud Functions only        |
| `settings/clinic`                | brand name, hours, days off, per-clinic/per-service switches and durations                              | signed-in users             | admins                      |
| `users/{uid}`                    | display name, phone, locale                                                                             | the user and staff          | the user (never their role) |

Times are stored as `date` (`YYYY-MM-DD`) + `startMin` (minutes after midnight) in the clinic time zone (`Asia/Jerusalem`), so they never shift with the device's time zone.

## Booking flow

1. The app validates the request with `BookingRequestSchema` for instant feedback.
2. `createBooking` (Cloud Function) re-validates, then in **one transaction** reads the doctor's appointments for that day, runs `planBooking`, writes the appointment and rewrites the `availability` document.
3. Concurrent requests for the same slot serialise on the transaction: one succeeds, the other receives `slot_unavailable`, which the app translates and sends the patient back to pick another time.
4. Staff confirm / check-in / complete through `updateAppointmentStatus`, which enforces `STATUS_TRANSITIONS`.
5. The front desk books phone calls and walk-ins through `createDeskBooking` (staff only): same rules and transaction, `source: 'desk'`, confirmed immediately, patient keyed `desk:<phone>` until they sign in with that number.

## Conventions

- Strict TypeScript, `noUncheckedIndexedAccess`, type-only imports.
- Every visible string comes from the dictionaries; option values are stored as keys, never as translated text.
- Colours, spacing, radii and fonts come from `apps/mobile/src/theme/tokens.ts`.
- Layout uses logical properties (`start`/`end`) so RTL and LTR share one code path; arrows are mirrored explicitly.
