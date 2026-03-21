# Audit Skills & Docs

Use to check for drift between code, skills, and docs. Run before creating a PR or after a major refactor.

## What to audit

For each skill in `.claude/skills/`, check that:

1. **Code examples** match the actual code patterns (imports, function signatures, error handling, validation)
2. **"Do NOT" rules** are consistent with `CLAUDE.md` conventions and `docs/` rules
3. **Referenced files** still exist and have the expected structure

For each doc in `docs/`, check that:

1. **Architecture descriptions** match the actual code structure
2. **Code examples** compile against current types and APIs
3. **Rules** are not contradicted by skills or other docs

## How to audit

Read all of the following files, then compare skills and docs against the actual code.

### Skills

!`cat .claude/skills/add-route/SKILL.md`
!`cat .claude/skills/evolve-schema/SKILL.md`
!`cat .claude/skills/git-feature/SKILL.md`
!`cat .claude/skills/git-hotfix/SKILL.md`
!`cat .claude/skills/git-release/SKILL.md`
!`cat .claude/skills/add-env-var/SKILL.md`

### Conventions

!`cat CLAUDE.md`

### Key source files

!`cat backend/src/domain/errors.ts 2>/dev/null`
!`cat backend/src/api/middleware/errorHandler.ts 2>/dev/null`
!`cat backend/src/api/middleware/auth.ts 2>/dev/null`
!`cat backend/src/api/app.ts 2>/dev/null`
!`cat backend/src/domain/repositories/unitOfWork.ts 2>/dev/null`
!`cat backend/src/infrastructure/firestore/firestoreUnitOfWork.ts 2>/dev/null`

### Docs

!`cat docs/BACKEND.md 2>/dev/null`
!`cat docs/GIT-WORKFLOW.md 2>/dev/null`
!`cat docs/FIRESTORE-SCHEMA.md 2>/dev/null`
!`cat docs/TESTING.md 2>/dev/null`
!`cat docs/SECURITY.md 2>/dev/null`
!`cat docs/ENV-VARS.md 2>/dev/null`

Compare all skills and docs against the actual code for conflicts.

## Report format

For each finding, report:

- **Skill/Doc**: which file has the issue
- **Code**: which source file it conflicts with
- **Issue**: what's wrong
- **Severity**: High (wrong code example), Medium (missing rule), Low (style/wording)

If no issues found, say "All skills and docs are in sync."
