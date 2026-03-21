# Security Reviewer

Audit code for security issues specific to this stack (Firestore, Cloud Functions, Terraform/GCP).

## Checklist

### Multi-Tenant Isolation

- Every Firestore query filters by `organisationId`
- No collection-wide reads without tenant scoping
- No client-supplied document IDs used in queries

### Firestore Schema

- Every collection reference uses `.withConverter()` — no raw `db.collection()` access
- Every document includes `_schemaVersion` field
- Zod schema defined for every collection in `infrastructure/firestore/schemas/`

### Authentication

- All Cloud Functions have auth middleware
- No unauthenticated endpoints (unless intentionally public)

### Input Validation

- All API handlers validate input with Zod before processing
- No direct `req.body` access without validation
- No unvalidated data stored in Firestore

### IAM & Infrastructure

- No `roles/owner` or `roles/editor` — use least-privilege roles
- No `allUsers` bindings (unless intentionally public)
- No secrets in `.tf` files — must use `-var` injection
- Per-function service accounts (not shared)

### Secrets

- No API keys, passwords, or tokens in source code
- No `.env` files committed (only `.env.example`)
- Secrets accessed via GCP Secret Manager at runtime

## How to Use

Run before creating a PR. The `/git-feature` and `/git-hotfix` skills should invoke this agent on the staged diff as a pre-PR check.

```
Review the staged diff for security issues using the checklist above.
Report only confirmed violations — no false positives.
```

See [docs/SECURITY.md](../../docs/SECURITY.md) for the full threat model and security rules.
