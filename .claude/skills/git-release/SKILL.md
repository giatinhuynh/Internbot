# Create Release

Use when preparing a new release from `develop` to `main`.

## Steps

1. **Check no existing release branch** — only one `release/*` branch may exist at a time:

   ```bash
   git branch -r --list 'origin/release/*'
   ```

   If one exists, abort and complete or abandon it first.

2. **Ask for approval** — creating release branches needs approval per agent permissions.

3. Create release branch from `develop`:

   ```bash
   git checkout develop && git pull origin develop
   git checkout -b release/{{JIRA_PROJECT_KEY}}-{number}-{short-description}
   ```

4. Bump version, update changelog, final fixes. Commit with:

   ```
   chore(release): prepare v{X.Y.Z}

   Refs: {{JIRA_PROJECT_KEY}}-{number}
   ```

5. Run full checks:

   ```bash
   pnpm run lint && pnpm run typecheck && pnpm run test:all && pnpm run build
   ```

6. Push and create PR targeting `main`:
   ```bash
   git push -u origin HEAD
   gh pr create --base main --title "chore(release): prepare v{X.Y.Z}" --body "..."
   ```

**After human-approved merge (needs approval):** The following steps push to `main` and `develop` — agent cannot perform these without approval.

7. Tag the release:

   ```bash
   git checkout main && git pull origin main
   git tag v{X.Y.Z} && git push origin v{X.Y.Z}
   ```

8. Back-merge `main` into `develop`:
   ```bash
   git checkout develop && git merge main && git push origin develop
   ```

## Do NOT

- Skip the back-merge — `develop` must stay in sync with `main`
- Use squash merge — releases use merge commits to preserve history
- Create a release while another `release/*` branch exists
