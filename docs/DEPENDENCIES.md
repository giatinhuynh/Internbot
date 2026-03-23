# Dependencies

## Package Management

This project uses **pnpm** with workspaces. Three workspace packages plus the root:

```
package.json            # Root — dev scripts, shared dev dependencies
pnpm-workspace.yaml     # Workspace definition
frontend/package.json   # Next.js dependencies
backend/package.json    # Cloud Functions dependencies
e2e/package.json        # Playwright E2E test dependencies
```

## Adding Dependencies

### Backend (Cloud Functions)

```bash
cd backend
pnpm add <package>
```

### Frontend (Next.js)

```bash
cd frontend
pnpm add <package>
```

### Dev dependencies (root)

Shared tooling (Prettier, Lefthook, Commitlint) lives in the root:

```bash
pnpm add -D <package>
```

## Version Pinning

Use **exact versions** for all production dependencies — no `^` or `~`:

```bash
pnpm add zod --save-exact    # Produces "zod": "4.3.6" not "^4.3.6"
```

This applies to **all** dependencies — including dev dependencies, which also run in CI.

## Auditing

Run `pnpm audit` periodically:

```bash
pnpm audit
```

Fix vulnerabilities before merging:

```bash
pnpm audit --fix
```

## Node.js Version

This project targets Node.js **22** (LTS). Ensure your local version matches:

```bash
node --version  # Should be v22.x
```

The `.nvmrc` file is set to `22` for version manager compatibility.
