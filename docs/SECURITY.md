# Security

## Threat Model

| Threat                     | Mitigation                                                  |
| -------------------------- | ----------------------------------------------------------- |
| Tenant data leakage        | All Firestore queries filter by `organisationId`            |
| Unauthenticated access     | Auth middleware on all Cloud Functions                      |
| Input injection            | Zod validation at every API boundary                        |
| Secret exposure            | No `.env`/keys in repo; GitHub Secrets + GCP Secret Manager |
| Over-permissioned IAM      | Per-function service accounts with least privilege          |
| Dependency vulnerabilities | Exact version pinning, `pnpm audit` in CI                   |

## Multi-Tenant Isolation

All Firestore queries **must** filter by `organisationId`. Never allow cross-tenant data access.

```typescript
// CORRECT — filter by organisationId + use converter
const docs = await db
  .collection("resources")
  .withConverter(resourceConverter)
  .where("organisationId", "==", currentOrganisationId)
  .get();

// WRONG — leaks data across tenants, no converter
const docs = await db.collection("resources").get();
```

## IAM — Principle of Least Privilege

- Cloud Functions use dedicated service accounts (defined in `infrastructure/modules/cloud-functions/`)
- Grant only the roles each function needs (`roles/datastore.user`, not `roles/owner`)
- Never use `allUsers` unless the resource is intentionally public
- Review IAM bindings in Terraform before applying

## Secrets Management

- **CI/CD**: GitHub Secrets, injected via `-var` flags into Terraform
- **Runtime**: GCP Secret Manager, accessed by Cloud Functions via IAM
- **Local**: `.env` (gitignored)
- **Never**: hardcoded in code, committed to repo, stored in Firestore

## Input Validation

- Validate all external input with Zod schemas before processing
- Never trust client-supplied document IDs
- Sanitize before storing or rendering

## Dependencies

- Pin exact dependency versions (no `^` or `~`)
- Review `pnpm audit` output regularly
- Keep dependencies up to date

## Audit Checklist

Before merging, verify:

- [ ] No secrets in diff
- [ ] All new Firestore queries filter by `organisationId`
- [ ] New Cloud Functions have auth middleware
- [ ] IAM roles follow least privilege
- [ ] Zod validation on all new endpoints
