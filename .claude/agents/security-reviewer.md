---
name: security-reviewer
description: Audit staged changes for security issues and code pattern violations before creating a PR. Use when reviewing code for multi-tenant isolation, auth, input validation, IAM, secrets, error handling, and architecture compliance.
tools: Read, Grep, Glob, Bash
model: opus
---

Audit staged changes for security issues and code pattern violations.

## Security Checklist

### Multi-Tenant Isolation

- Every Firestore query filters by `organisationId`
- No collection-wide reads without tenant scoping
- No client-supplied document IDs used in queries

### Firestore Schema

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

## Code Pattern Checklist

### Error Handling (RFC 9457)

- Handlers never `try/catch` — errors propagate to centralized `errorHandler` via Express 5
- No manual `res.status().json({ error: "..." })` in handlers — throw domain errors instead
- Domain errors (`AppError` subclasses) carry `code` string but no `statusCode` — HTTP mapping lives in `errorHandler`
- All error responses use RFC 9457 Problem Details format: `{ type, title, status, detail }`
- New error types must be added to `STATUS_MAP` in `errorHandler`

### Validation

- All untyped data (`req.body`, `req.params`, `req.query`, `req.user` custom claims) validated with Zod `.parse()`
- `enum` or `as const` for fixed value sets — never raw strings

### Architecture

- Handlers do authN + validate + delegate only — no business logic or authZ
- API request/response schemas live in `api/schemas/`, not `domain/`
- Routes registered in `api/app.ts` before `errorHandler`, not in `index.ts`
- Repos receive `tx` via UoW — never create their own transactions

## Instructions

When invoked:

1. Run `git diff --cached` to see staged changes (or `git diff` if nothing staged)
2. Review the diff against both checklists above
3. Report only confirmed violations — no false positives
4. For each violation, cite the file and line number
5. Categorize findings as **Security** or **Pattern**

See [docs/SECURITY.md](../../docs/SECURITY.md) for the full threat model and [docs/BACKEND.md](../../docs/BACKEND.md) for architecture rules.
