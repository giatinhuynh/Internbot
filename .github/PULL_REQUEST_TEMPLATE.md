## Summary
<!-- What changed and why (1-3 bullets) -->
-

## Type
<!-- Check one -->
- [ ] Feature
- [ ] Bug fix
- [ ] Refactor
- [ ] Chore / CI
- [ ] Hotfix

## Jira
[{{JIRA_PROJECT_KEY}}-XXX]({{JIRA_BASE_URL}}/browse/{{JIRA_PROJECT_KEY}}-XXX)

## Test Plan
- [ ] Tests pass (`pnpm run test`)
- [ ] Lint passes (`pnpm run lint`)
- [ ] Type check passes (`pnpm run typecheck`)
- [ ] Terraform validates (`cd infrastructure && terraform validate`)

## Security Checklist
- [ ] Domain layer has no framework imports
- [ ] All Firestore queries filter by `organisationId`
- [ ] New endpoints have auth middleware
- [ ] Zod validation on all new/changed endpoints
- [ ] IAM roles follow least privilege
- [ ] No secrets or `.env` files committed

## Breaking Changes
<!-- Delete if none -->
None
