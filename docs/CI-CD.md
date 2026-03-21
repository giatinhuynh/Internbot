# CI/CD

> **Note:** Workflows described below are planned but not yet implemented. `.github/workflows/` currently contains only `.gitkeep`.

## Pipeline Architecture

Reusable workflows in `.github/workflows/`. Two entry points:

| Trigger                   | Workflow     | What runs                                                       |
| ------------------------- | ------------ | --------------------------------------------------------------- |
| PR to `main` or `develop` | `ci.yml`     | lint → typecheck → test → terraform validate                    |
| Push to `develop`         | `deploy.yml` | lint → typecheck → test → terraform validate → deploy (dev)     |
| Push to `release/*`       | `deploy.yml` | lint → typecheck → test → terraform validate → deploy (staging) |
| Push to `main`            | `deploy.yml` | lint → typecheck → test → terraform validate → deploy (prod)    |

## Reusable Workflows

| File                        | Purpose                                                |
| --------------------------- | ------------------------------------------------------ |
| `lint.yml`                  | ESLint on frontend + backend                           |
| `typecheck.yml`             | `tsc --noEmit` on frontend + backend                   |
| `test.yml`                  | Unit tests + integration tests with Firestore emulator |
| `terraform-validate.yml`    | `terraform fmt -check` + `validate` + `tflint`         |
| `deploy-backend.yml`        | Build + `gcloud functions deploy`                      |
| `deploy-frontend.yml`       | Build + upload `out/` to Cloud Storage                 |
| `deploy-infrastructure.yml` | `terraform plan` + `apply`                             |

## Authentication

**GCP Workload Identity Federation** — no static service account keys.

Required GitHub environment variables per environment (dev, staging, prod):

| Variable                         | Purpose                           |
| -------------------------------- | --------------------------------- |
| `GCP_WORKLOAD_IDENTITY_PROVIDER` | WIF provider resource name        |
| `GCP_SERVICE_ACCOUNT`            | Service account email             |
| `GCP_PROJECT_ID`                 | GCP project ID                    |
| `GCP_REGION`                     | GCP region                        |
| `FRONTEND_BUCKET_NAME`           | Cloud Storage bucket for frontend |
| `NEXT_PUBLIC_API_URL`            | Backend API URL (build-time)      |

## Rules

- Reusable workflows are `workflow_call` — never duplicate pipeline logic
- Deploy workflows use `concurrency` to prevent parallel deploys to the same env
- CI uses `cancel-in-progress: true` — deploy uses `false`
- All secrets via GitHub Secrets, all config via GitHub environment variables
- No static service account keys — use Workload Identity Federation
- Use `pnpm/action-setup@v4` + `actions/setup-node@v4` with `cache: pnpm`
- Firestore emulator requires Java — use `actions/setup-java@v4` in test workflows
