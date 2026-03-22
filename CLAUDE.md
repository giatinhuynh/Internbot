# {{PROJECT_NAME}}

{One-line project description.}

## Agent Permissions

**CAN:** create feature branches from `develop`, commit/push to feature branches, create PRs targeting `develop`, transition Jira tickets.

**CANNOT (needs approval):** merge PRs, push to `main`/`develop`, create release/hotfix branches, delete branches.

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

## Conventions

- TypeScript strict mode in all files
- Zod for runtime validation at system boundaries — validate all user inputs, never store unvalidated strings
- `enum` or `as const` for fixed value sets — never raw strings
- Domain entities are plain TypeScript in `backend/src/domain/entities/` — no Zod, no framework imports
- Repository pattern: interfaces in `backend/src/domain/`, implementations in `backend/src/infrastructure/`
- When changing code patterns documented in skills (`.claude/skills/`) or docs (`docs/`), update them in the same session. Skills are the source of truth for code generation; docs are the source of truth for architecture.
- Agents and skills must discover files dynamically (Glob, `find`) — never hardcode file lists that go stale when files are added or removed.

## Docs

| Doc                                                  | Scope                                     |
| ---------------------------------------------------- | ----------------------------------------- |
| [ARCHITECTURE.md](ARCHITECTURE.md)                   | Layer rules, data flow, function patterns |
| [docs/BACKEND.md](docs/BACKEND.md)                   | Handlers, UoW, testing, Docker emulators  |
| [docs/FRONTEND.md](docs/FRONTEND.md)                 | Components, Firebase Auth, Figma workflow |
| [docs/INFRASTRUCTURE.md](docs/INFRASTRUCTURE.md)     | Terraform modules, rules                  |
| [docs/SECURITY.md](docs/SECURITY.md)                 | Threat model, multi-tenancy, IAM, secrets |
| [docs/FIRESTORE-SCHEMA.md](docs/FIRESTORE-SCHEMA.md) | Zod converters, schema evolution          |
| [docs/TESTING.md](docs/TESTING.md)                   | Testing philosophy, test levels           |
| [docs/GIT-WORKFLOW.md](docs/GIT-WORKFLOW.md)         | Gitflow, branch naming, merge strategy    |
| [docs/CI-CD.md](docs/CI-CD.md)                       | Pipeline architecture, reusable workflows |
| [docs/ENV-VARS.md](docs/ENV-VARS.md)                 | Env var rules, secrets management         |
| [docs/DEPENDENCIES.md](docs/DEPENDENCIES.md)         | pnpm workspaces, version pinning          |
