# Architecture

## Overview

Firebase-native, clean architecture. Dependencies point inward: `domain` ← `application` ← `infrastructure` ← `api`.

```
frontend/src/              Next.js SSR — Firebase App Hosting
backend/src/
  ├── api/                 Express app (fat lambda) — all HTTP routes
  │   ├── app.ts           Route registration, CORS, middleware
  │   ├── middleware/      Auth middleware
  │   └── *.ts             Route handlers
  ├── application/         Use cases (commands/ + queries/), actor, ports
  ├── domain/              Entities, value objects, repository interfaces (pure TS, no Zod)
  ├── infrastructure/      Firebase Admin, Firestore Zod schemas + converters, config
  ├── triggers/            Firestore event-triggered functions (thin lambdas)
  └── index.ts             Exports: api (fat lambda) + triggers (thin lambdas)
infrastructure/            Terraform modules (Firebase + GCP)
docker/
  ├── emulator/            Firebase emulator Docker setup
  └── frontend/            Next.js Docker setup (dev + prod targets)
e2e/                       Playwright E2E tests
```

## Function Pattern

| Type               | Pattern                          | Why                                                          |
| ------------------ | -------------------------------- | ------------------------------------------------------------ |
| HTTP routes        | 1 Express app → `onRequest(app)` | Fat lambda: 1 cold start, shared middleware, all routes warm |
| Firestore triggers | 1 function per trigger           | Thin lambda: independent scaling per event type              |
| Scheduled jobs     | 1 function per schedule          | Thin lambda: independent schedule                            |

## Layer Rules

- **Domain** (`backend/src/domain/`): pure TypeScript — no imports from Firebase, GCP SDK, or any framework
- **Application** (`backend/src/application/`): orchestrates domain logic, depends only on domain interfaces
- **Infrastructure** (`backend/src/infrastructure/`): implements domain interfaces using Firebase Admin SDK — never imports from `api/`
- **API** (`backend/src/api/`): Express handlers — validates input (Zod), verifies auth, calls application layer. Only `app.ts` (the composition root) may import from `infrastructure/`; middleware and handlers must not

## Data Flow

```
Client → Firebase App Hosting (Next.js SSR)
Client → Firebase Auth (login/signup)
Client → Cloud Functions /api/* (Express) → application/ → domain/ ← infrastructure/ → Firestore
Client → Firebase Storage (file uploads)
```

## Multi-Tenancy

All Firestore queries filter by `organisationId`. No exceptions. See [docs/SECURITY.md](docs/SECURITY.md).

## Infrastructure

Managed by Terraform in `infrastructure/`. Each module has `main.tf`, `variables.tf`, `outputs.tf`:

| Module                      | Resources                                                 |
| --------------------------- | --------------------------------------------------------- |
| `modules/firebase-project/` | Firebase project, web app, API enablement                 |
| `modules/auth/`             | Identity Platform (email/password auth)                   |
| `modules/firestore/`        | Firestore database, indexes, security rules               |
| `modules/cloud-functions/`  | Cloud Functions v2, service accounts, IAM                 |
| `modules/storage/`          | Firebase Storage, security rules, functions source bucket |
| `modules/app-hosting/`      | Firebase App Hosting (Next.js SSR)                        |

All infrastructure managed via Terraform. Uses `google-beta` provider for Firebase resources.
