# Git Workflow

This project uses **Gitflow** + **Jira** (project `IC` — Internbot-Capstone). All branch management is automated via Claude Code skills.

Every feature, fix, or chore is tracked by a Jira ticket (`IC-*`). The ticket key appears in the branch name, commit trailer, and PR title so Atlassian's GitHub integration can auto-link and auto-transition.

## Branch Structure

```
main         ← production (protected, deploys automatically)
  ↑
develop      ← integration (protected, CI runs on every push)
  ↑
feature/*    ← new features (branched from develop)
release/*    ← release prep (branched from develop)
hotfix/*     ← urgent production fixes (branched from main)
```

## Branch Naming

| Type    | Pattern                          | Example                             |
| ------- | -------------------------------- | ----------------------------------- |
| Feature | `feature/IC-XX-{kebab-case}`     | `feature/IC-57-phase-1-identity`    |
| Hotfix  | `hotfix/IC-XX-{kebab-case}`      | `hotfix/IC-91-auth-token-expiry`    |
| Release | `release/{semver}`               | `release/1.3.0`                     |

Feature and hotfix branches always carry the Jira ticket key. Release branches are versioned, not ticket-scoped.

## Workflow

### New feature

```
/git-feature → creates feature/* → PR to develop → merge → delete branch
```

### Production fix

```
/git-hotfix → creates hotfix/* from main → PR to main → merge → back-merge to develop → tag
```

### Release

```
/git-release → creates release/* → version bump → PR to main → merge → tag → back-merge to develop
```

## Commit Messages (Conventional Commits + Jira)

The `commit-msg` hook enforces Conventional Commits. We additionally add a Jira trailer on the last line of the message body so every commit links to its ticket.

```
<type>(<scope>): <description>

<body — optional paragraph>

IC-XX
```

Examples:

```
feat(auth): implement POST /auth/sync

IC-57
```

```
fix(auth): handle token expiry on refresh

Closes IC-91
```

`IC-XX` alone adds a reference; `Closes IC-XX` both references and transitions the ticket to Done when the PR merges (Atlassian GitHub integration).

**Types:** `feat` · `fix` · `docs` · `style` · `refactor` · `test` · `chore` · `build` · `ci` · `perf` · `revert`

## Pull Requests

PR title format:

```
[IC-XX] <type>: <summary>
```

PR body must include a `Jira` section with `Refs IC-XX` (or `Closes IC-XX`):

```markdown
## Summary
- …

## Jira
- Refs IC-57

## Test plan
- [ ] …
```

The `[IC-XX]` prefix is what Atlassian's GitHub app reads for the auto-link in the Jira ticket's development panel.

## Merge Strategy

| Direction                       | Strategy     | Why                             |
| ------------------------------- | ------------ | ------------------------------- |
| `feature/*` → `develop`         | Squash merge | Clean linear history on develop |
| `release/*` → `main`            | Merge commit | Preserve release history        |
| `hotfix/*` → `main`             | Merge commit | Preserve fix history            |
| `main` → `develop` (back-merge) | Merge commit | Bring hotfix back to develop    |

## Release Rule

Only **one** `release/*` branch may exist at a time. Complete or abandon the current release before starting another — concurrent releases deploy to the same staging environment and would overwrite each other.

If a production fix is needed while a release is in staging, use `hotfix/*` instead (branches from `main`, bypasses staging).

## Protected Branches

`main` and `develop` are protected — no direct pushes. All changes go through pull requests.

CI must pass before merge:

- Lint + typecheck
- Unit tests
- Secret scan (gitleaks)
