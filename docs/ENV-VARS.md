# Environment Variables

## Rule: One `.env` File Per Package

Do not use `.env.local`, `.env.development`, `.env.production`, or any environment-specific `.env.*` files. CI/CD handles environment-specific values.

| File                    | Purpose                                               | Committed?      |
| ----------------------- | ----------------------------------------------------- | --------------- |
| `backend/.env.example`  | Documents all backend vars with placeholders          | Yes             |
| `backend/.env`          | Your local backend values (copy from `.env.example`)  | No (gitignored) |
| `frontend/.env.example` | Documents all frontend vars with placeholders         | Yes             |
| `frontend/.env`         | Your local frontend values (copy from `.env.example`) | No (gitignored) |

Infrastructure has no `.env` — values injected via `-var` flags from GitHub env vars.

## Adding Variables

Use the `/add-env-var` skill for step-by-step instructions. Backend variables touch 5 places (`.env.example`, `.env`, `backend/src/infrastructure/config/env.ts`, Terraform, GitHub). Frontend variables touch 2 (`.env.example`, `.env`).

## Secrets

- **CI/CD**: GitHub Secrets → `terraform -var`
- **Runtime**: GCP Secret Manager → Cloud Functions via IAM
- **Local**: `.env` (gitignored)
- **Never**: hardcoded in code, committed to repo
