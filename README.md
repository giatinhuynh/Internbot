# {{PROJECT_NAME}}

{One-line project description.}

## Prerequisites

- Node.js 22 (LTS)
- pnpm (`corepack enable`)
- Docker (for Firebase emulators)
- [Firebase CLI](https://firebase.google.com/docs/cli) (`npm install -g firebase-tools`)
- Terraform >= 1.10
- [tflint](https://github.com/terraform-linters/tflint)
- [gitleaks](https://github.com/gitleaks/gitleaks)

## Getting Started

```bash
# Install dependencies
pnpm install

# Copy env files
cp frontend/.env.example frontend/.env
cp backend/.env.example backend/.env

# Install git hooks (auto-installed on pnpm install)
pnpm run hooks

# Start development (frontend + emulators via Docker)
pnpm run dev
```

## Project Structure

```
frontend/          Next.js SSR (Firebase App Hosting)
backend/           Firebase Cloud Functions v2 (Express fat lambda)
infrastructure/    Terraform (Firebase + GCP)
backend/docker/    Dockerfile for Firebase emulators
docs/              Project conventions and guides
.claude/           Claude Code harness (agents, skills, hooks)
.github/           PR template, CI/CD workflows
```

## Commands

```bash
pnpm run dev              # Frontend dev + emulators (Docker)
pnpm run build            # Build all
pnpm run test             # Unit tests (supertest, no emulator)
pnpm run test:integration # Integration tests (Docker emulators)
pnpm run test:component   # Component tests (Docker emulators + Functions)
pnpm run test:all         # Unit + integration + component
pnpm run lint             # ESLint
pnpm run format           # Prettier
pnpm run typecheck        # tsc --noEmit
pnpm run emulator         # Start emulators (Docker)
pnpm run emulator:down    # Stop emulators
pnpm run validate         # Check for unreplaced {{placeholders}}
pnpm run hooks            # Install git hooks (Lefthook)
```

## Git Workflow

This project uses **Gitflow**. See [docs/git-workflow.md](docs/git-workflow.md) for details.

| Branch      | Purpose                           |
| ----------- | --------------------------------- |
| `main`      | Production                        |
| `develop`   | Integration                       |
| `feature/*` | New features → `develop`          |
| `release/*` | Release prep → `main` + `develop` |
| `hotfix/*`  | Urgent fixes → `main` + `develop` |

## Claude Code Setup

This project includes a Claude Code harness with agents, skills, and MCP plugins pre-configured in `.claude/`.

### MCP Plugins

Run `/mcp` in Claude Code to configure and authenticate each plugin:

| Plugin    | Purpose                          | Auth                    |
| --------- | -------------------------------- | ----------------------- |
| Context7  | Up-to-date library documentation | No auth required        |
| Atlassian | Jira/Confluence integration      | Authenticate via `/mcp` |
| Figma     | Design-to-code workflows         | Authenticate via `/mcp` |

### Available Skills

| Skill            | Description                |
| ---------------- | -------------------------- |
| `/git-feature`   | Create feature branch + PR |
| `/git-hotfix`    | Create hotfix branch       |
| `/git-release`   | Create release             |
| `/add-route`     | Add HTTP route             |
| `/evolve-schema` | Evolve Firestore schema    |
| `/add-env-var`   | Add environment variable   |

## Documentation

| Topic            | Link                                                 |
| ---------------- | ---------------------------------------------------- |
| Architecture     | [ARCHITECTURE.md](ARCHITECTURE.md)                   |
| Backend          | [docs/BACKEND.md](docs/BACKEND.md)                   |
| Frontend         | [docs/FRONTEND.md](docs/FRONTEND.md)                 |
| Infrastructure   | [docs/INFRASTRUCTURE.md](docs/INFRASTRUCTURE.md)     |
| Security         | [docs/SECURITY.md](docs/SECURITY.md)                 |
| Git workflow     | [docs/git-workflow.md](docs/git-workflow.md)         |
| CI/CD            | [docs/ci-cd.md](docs/ci-cd.md)                       |
| Env vars         | [docs/env-vars.md](docs/env-vars.md)                 |
| Testing          | [docs/testing.md](docs/testing.md)                   |
| Dependencies     | [docs/dependencies.md](docs/dependencies.md)         |
| Firestore schema | [docs/firestore-schema.md](docs/firestore-schema.md) |
