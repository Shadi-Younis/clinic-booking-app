# Working on this repository

Monorepo (npm workspaces, npm 11). Read `docs/ARCHITECTURE.md` first.

- Business rules live in `packages/core` (pure TypeScript, no React/Firebase). Change rules there, add a test in `packages/core/test`.
- Apps talk to data only through the ports in `packages/data/src/ports.ts`.
- Every user-facing string goes in all three dictionaries (`packages/core/src/i18n/{ar,he,en}.ts`); the type system and tests enforce it.
- Appointments are written only by Cloud Functions (`firebase/functions`). Never loosen `firebase/firestore.rules` to let clients write them.
- Mobile app specifics: see `apps/mobile/AGENTS.md`.

Before finishing any change: `npm run check` (format, lint, typecheck, tests).
