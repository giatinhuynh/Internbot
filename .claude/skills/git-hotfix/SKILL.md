# Create Hotfix

Use for urgent production fixes that can't wait for a release.

## Steps

1. **Ask for approval** — creating hotfix branches needs approval per agent permissions.

2. Create hotfix branch from `main`:

   ```bash
   git checkout main && git pull origin main
   git checkout -b hotfix/{{JIRA_PROJECT_KEY}}-{number}-{short-description}
   ```

3. Fix the issue and commit:

   ```
   fix({scope}): {description}

   Refs: {{JIRA_PROJECT_KEY}}-{number}
   ```

4. Run full checks:

   ```bash
   pnpm run lint && pnpm run typecheck && pnpm run test:all
   ```

5. Push and create PR targeting `main`:
   ```bash
   git push -u origin HEAD
   gh pr create --base main --title "fix({scope}): {description}" --body "..."
   ```

**After human-approved merge (needs approval):** The following steps push to `main` and `develop` — agent cannot perform these without approval.

6. Tag the patch:

   ```bash
   git checkout main && git pull origin main
   git tag v{X.Y.Z} && git push origin v{X.Y.Z}
   ```

7. Back-merge `main` into `develop`:
   ```bash
   git checkout develop && git merge main && git push origin develop
   ```

## Do NOT

- Branch from `develop` — hotfixes come from `main`
- Skip the back-merge into `develop`
- Use squash merge — hotfixes use merge commits to preserve history
