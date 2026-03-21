# Infrastructure

All infrastructure managed by **Terraform** using the `google` and `google-beta` providers. Firebase resources require the `google-beta` provider.

## Rule: No Manual Console Changes

**All infrastructure changes go through Terraform.** Never modify resources in the GCP Console or Firebase Console.

Manual changes cause **drift** — Terraform state no longer matches reality. Next `terraform apply` will either fail or overwrite your manual change.

If drift already happened:
```bash
terraform plan                    # Shows what drifted
terraform import <resource> <id>  # Import manually created resource into state
```

## Modules

| Module | Resources | Provider |
|---|---|---|
| `modules/firebase-project/` | Firebase project, web app, API enablement | google-beta |
| `modules/auth/` | Identity Platform (email/password) | google-beta |
| `modules/firestore/` | Firestore database, indexes, security rules | google + google-beta |
| `modules/cloud-functions/` | Cloud Functions v2, service accounts, IAM | google |
| `modules/storage/` | Firebase Storage, security rules, functions source bucket | google + google-beta |
| `modules/app-hosting/` | Firebase App Hosting backend (Next.js SSR) | google-beta |

## Rules

- All changes via Terraform — never manual GCP Console or Firebase Console changes
- No `roles/owner` or `roles/editor` — use least-privilege roles
- No secrets in `.tf` files — inject via `-var` from CI/CD
- No `.tfvars` files — all values from GitHub environment variables
- Firestore Security Rules stored in `modules/firestore/firestore.rules`
- Storage Security Rules stored in `modules/storage/storage.rules`
- Each module has `main.tf`, `variables.tf`, `outputs.tf`

## App Hosting Setup

Firebase App Hosting requires a one-time GitHub connection via the Firebase Console:
1. Go to Firebase Console → App Hosting
2. Connect your GitHub repository
3. Note the Developer Connect repository resource name
4. Pass it as `var.repository` in Terraform

## Commands

```bash
cd infrastructure && terraform init      # Initialize
cd infrastructure && terraform plan      # Preview changes
cd infrastructure && terraform apply     # Apply changes
cd infrastructure && terraform fmt       # Format files
```
