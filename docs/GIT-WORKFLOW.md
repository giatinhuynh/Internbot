# Git Workflow (Gitflow)

## Branches

| Branch      | Purpose                                                                   | Protected |
| ----------- | ------------------------------------------------------------------------- | --------- |
| `main`      | Production-ready code                                                     | Yes       |
| `develop`   | Integration branch for features                                           | Yes       |
| `feature/*` | New features — branch from `develop`                                      | No        |
| `release/*` | Release prep — branch from `develop`, merge to `main` + `develop`         | No        |
| `hotfix/*`  | Urgent production fixes — branch from `main`, merge to `main` + `develop` | No        |

## Branch Naming

Format: `{type}/{{JIRA_PROJECT_KEY}}-{number}-{short-description}`

| Type        | Source branch | Target             |
| ----------- | ------------- | ------------------ |
| `feature/`  | `develop`     | `develop`          |
| `fix/`      | `develop`     | `develop`          |
| `release/`  | `develop`     | `main` + `develop` |
| `hotfix/`   | `main`        | `main` + `develop` |
| `chore/`    | `develop`     | `develop`          |
| `refactor/` | `develop`     | `develop`          |

## Commit Messages

[Conventional Commits](https://www.conventionalcommits.org/) + Jira reference:

```
{type}({scope}): {description}

Refs: {{JIRA_PROJECT_KEY}}-{number}
```

Types: `feat`, `fix`, `refactor`, `chore`, `test`, `docs`, `perf`, `ci`

## Merge Strategy

| Direction                       | Strategy     |
| ------------------------------- | ------------ |
| Feature → `develop`             | Squash merge |
| `release/*` → `main`            | Merge commit |
| `hotfix/*` → `main`             | Merge commit |
| `main` → `develop` (back-merge) | Merge commit |

## Release Rule

Only one `release/*` branch may exist at a time. Complete or abandon the current release before starting another. All release branches deploy to the same staging environment — concurrent releases would overwrite each other.

If a production fix is needed while a release is in staging, use `hotfix/*` (branches from `main`, bypasses staging).

## Deployment

| Branch      | Environment | GCP Project                  | Lifecycle |
| ----------- | ----------- | ---------------------------- | --------- |
| `develop`   | dev         | `{{GCP_PROJECT_ID}}-dev`     | Permanent |
| `release/*` | staging     | `{{GCP_PROJECT_ID}}-staging` | Permanent |
| `main`      | prod        | `{{GCP_PROJECT_ID}}-prod`    | Permanent |

Trigger: auto on push.

## CI/CD Pipeline

Each push to a protected branch: `lint → build → test → deploy`

PRs to `main` or `develop`: `lint → build → test` (no deploy)

Key patterns:

- Reusable workflows (lint.yml, build.yml, test.yml, deploy.yml)
- GCP Workload Identity Federation — no static service account keys
- Per-environment concurrency groups
- All env values from GitHub environment variables, injected via `-var`

## Jira

- Project: `{{JIRA_PROJECT_KEY}}`
- URL: `{{JIRA_BASE_URL}}/browse/{{JIRA_PROJECT_KEY}}-XXX`
