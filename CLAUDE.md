# Internbot

Intern management platform.

## Stack

TypeScript · Express 5 · Next.js · Firebase (Functions v2, Firestore, Auth, Storage) · Zod · pnpm

## Commands

```bash
pnpm run dev              # Frontend dev + emulators (Docker)
pnpm run build            # Build all
pnpm run test             # Unit tests (no emulator, supertest)
pnpm run test:integration # Integration tests (Docker emulators)
pnpm run test:component   # Component tests (Docker emulators + Functions)
pnpm run test:all         # Unit + integration + component
pnpm run test:e2e         # E2E tests (Playwright + Docker)
pnpm run lint             # ESLint
pnpm run format           # Prettier
pnpm run typecheck        # tsc --noEmit
docker compose up                     # Start emulators (Docker)
pnpm run validate         # Check for unreplaced {{placeholders}}
pnpm run hooks            # Install git hooks (Lefthook)
```

## Agent Permissions

**CAN:** create feature branches from `develop`, commit/push to feature branches, create PRs targeting `develop`, transition Jira tickets.

**CANNOT (needs approval):** merge PRs, push to `main`/`develop`, create release/hotfix branches, delete branches.

## Conventions

- TypeScript strict mode in all files
- Layer dependency: `domain` ← `application` ← `infrastructure` ← `api` — never import against this direction
- Domain entities are plain TypeScript in `backend/src/domain/entities/` — no Zod, no framework imports
- Repository pattern: interfaces in `backend/src/domain/`, implementations in `backend/src/infrastructure/`
- Zod for runtime validation at system boundaries — validate all user inputs, never store unvalidated strings
- `enum` or `as const` for fixed value sets — never raw strings
- Use `registerRoute()` in `app.ts` to register routes — handles both Express + OpenAPI in one call
- Never use `eslint-disable` comments — restructure the code to satisfy the rule instead
- When changing code patterns documented in skills (`.claude/skills/`) or docs (`docs/`), update them in the same session
- Agents and skills must discover files dynamically (Glob, `find`) — never hardcode file lists

## Docs

`ARCHITECTURE.md` — layers, data flow | `docs/BACKEND.md` — handlers, UoW, testing | `docs/FRONTEND.md` — components, auth | `docs/INFRASTRUCTURE.md` — Terraform | `docs/SECURITY.md` — threat model, IAM | `docs/FIRESTORE-SCHEMA.md` — Zod converters | `docs/TESTING.md` — test levels | `docs/GIT-WORKFLOW.md` — branching | `docs/CI-CD.md` — pipelines | `docs/ENV-VARS.md` — env vars | `docs/DEPENDENCIES.md` — version pinning
