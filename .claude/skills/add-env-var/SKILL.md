# Add Environment Variable

Use when adding a new environment variable to the project.

## Backend Variable — Update 5 Places

1. **`backend/.env.example`** — add with placeholder:

   ```
   NEW_VAR=placeholder
   ```

2. **`backend/.env`** — add with local value (do not commit this file)

3. **`backend/src/infrastructure/config/env.ts`** — add to the Zod schema:

   ```typescript
   const envSchema = z.object({
     // ... existing fields
     NEW_VAR: z.string().default("default-value"),
   });
   ```

4. **`infrastructure/variables.tf`** — declare variable:

   ```hcl
   variable "new_var" {
     description = "Description of what this variable does"
     type        = string
   }
   ```

   Reference in `infrastructure/modules/cloud-functions/main.tf` (uncomment `environment_variables` block if first variable):

   ```hcl
   environment_variables = {
     NEW_VAR = var.new_var
   }
   ```

5. **GitHub environment variables**:
   ```bash
   gh variable set NEW_VAR --env dev --body "dev-value"
   gh variable set NEW_VAR --env staging --body "staging-value"
   gh variable set NEW_VAR --env prod --body "prod-value"
   ```
   Reference in deploy workflow:
   ```yaml
   - run: terraform apply -var="new_var=${{ vars.NEW_VAR }}"
   ```

## Frontend Variable — Update 2 Places

1. **`frontend/.env.example`** — add with `NEXT_PUBLIC_` prefix
2. **`frontend/.env`** — add with local value

## Secrets

Use GitHub Secrets instead of variables:

```bash
gh secret set NEW_SECRET --env dev --body "secret-value"
```

## Do NOT

- Create `.env.local`, `.env.development`, `.env.production`, or any `.env.*` variant
- Only `.env.example` (committed) and `.env` (gitignored) exist per package
- Commit `.env` files
- Hardcode secrets in source code
