output "app_hosting_url" {
  description = "Firebase App Hosting URL"
  value       = module.app_hosting.uri
}

output "function_urls" {
  description = "URLs of deployed Cloud Functions"
  value       = module.cloud_functions.function_urls
}

output "firestore_database" {
  description = "Firestore database name"
  value       = module.firestore.database_name
}

output "storage_bucket" {
  description = "Firebase Storage bucket name"
  value       = module.storage.storage_bucket
}

output "auth_domain" {
  description = "Firebase Auth domain"
  value       = module.auth.auth_domain
}
