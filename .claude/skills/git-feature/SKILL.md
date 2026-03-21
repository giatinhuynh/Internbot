# Create Feature Branch + PR

Use when starting a new feature or bug fix from a Jira ticket.

## Steps

1. Ensure you're on `develop` and it's up to date:

   ```bash
   git checkout develop && git pull origin develop
   ```

2. Create feature branch:

   ```bash
   git checkout -b feature/{{JIRA_PROJECT_KEY}}-{number}-{short-description}
   ```

3. Implement the feature, committing with conventional commits:

   ```
   feat({scope}): {description}

   Refs: {{JIRA_PROJECT_KEY}}-{number}
   ```

4. Run checks before pushing:

   ```bash
   pnpm run lint && pnpm run typecheck && pnpm run test:all
   ```

5. Push and create PR targeting `develop`:

   ```bash
   git push -u origin HEAD
   gh pr create --base develop --title "{type}({scope}): {description}" --body "..."
   ```

6. Add PR link to Jira ticket.

**After human-approved merge:** squash merge into `develop`.

**Note:** This same flow applies to `fix/`, `chore/`, and `refactor/` branches — just change the prefix and commit type accordingly.

## Do NOT

- Target `main` — features always go to `develop`
- Skip lint/typecheck/test before pushing
- Use merge commit — features use squash merge
