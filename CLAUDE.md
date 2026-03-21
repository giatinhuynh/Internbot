# {{PROJECT_NAME}}

{One-line project description.}

## Agent Permissions

**CAN:** create feature branches from `develop`, commit/push to feature branches, create PRs targeting `develop`, transition Jira tickets.

**CANNOT (needs approval):** merge PRs, push to `main`/`develop`, create release/hotfix branches, delete branches.

## Conventions

- TypeScript strict mode in all files
- Zod for runtime validation at system boundaries — validate all user inputs, never store unvalidated strings
- `enum` or `as const` for fixed value sets — never raw strings
- Domain entities are plain TypeScript in `backend/src/domain/entities/` — no Zod, no framework imports
- API request/response shapes are Zod schemas in `backend/src/api/schemas/`
- Firestore document shapes are Zod schemas in `backend/src/infrastructure/firestore/schemas/`
- Repository pattern: interfaces in `backend/src/domain/`, implementations in `backend/src/infrastructure/`

### Backend

- HTTP routes: Express app behind `onRequest()` (fat lambda) — register in `api/app.ts`
- Triggers: one function per trigger (thin lambda) — export from `index.ts`
- Every Firestore query filters by `organisationId`
- Every Firestore collection uses `.withConverter()` with a Zod converter
- Every Firestore document includes `_schemaVersion`
- Firebase Auth token verified via `verifyIdToken()` on protected endpoints
- camelCase for API response fields
- See [docs/BACKEND.md](docs/BACKEND.md) for architecture, testing, and examples

### Frontend

- Functional components, PascalCase filenames
- API calls in `lib/api.ts`, never in components — auto-injects Firebase Auth token
- Auth state via `useAuth()` hook from `lib/auth.ts`
- Tailwind CSS v4 — configure via `@theme` in CSS, no `tailwind.config.js`
- See [docs/FRONTEND.md](docs/FRONTEND.md) for conventions, Figma workflow, and examples

## Commands

```bash
pnpm run dev              # Frontend dev + emulators (Docker)
pnpm run build            # Build all
pnpm run test             # Unit tests (no emulator, supertest)
pnpm run test:integration # Integration tests (Docker emulators)
pnpm run test:component   # Component tests (Docker emulators + Functions)
pnpm run test:all         # Unit + integration + component
pnpm run lint             # ESLint
pnpm run format           # Prettier
pnpm run typecheck        # tsc --noEmit
pnpm run emulator         # Start emulators (Docker)
pnpm run emulator:down    # Stop emulators
pnpm run validate         # Check for unreplaced {{placeholders}}
pnpm run hooks            # Install pre-commit hooks
```
