# Create Release

Use when preparing a new release from `develop` to `main`.

## Steps

1. Create release branch from `develop`:
   ```bash
   git checkout develop && git pull origin develop
   git checkout -b release/{{JIRA_PROJECT_KEY}}-{number}-v{X.Y.Z}
   ```

2. Bump version, update changelog, final fixes.

3. Run full checks:
   ```bash
   pnpm run lint && pnpm run typecheck && pnpm run test:all && pnpm run build
   ```

4. Push and create PR targeting `main`:
   ```bash
   git push -u origin HEAD
   gh pr create --base main --title "release: v{X.Y.Z}" --body "..."
   ```

**After human-approved merge (needs approval):**

5. Tag the release:
   ```bash
   git checkout main && git pull origin main
   git tag v{X.Y.Z} && git push origin v{X.Y.Z}
   ```

6. Back-merge `main` into `develop`:
   ```bash
   git checkout develop && git merge main && git push origin develop
   ```

## Do NOT
- Skip the back-merge — `develop` must stay in sync with `main`
- Use squash merge — releases use merge commits to preserve history
