output "storage_bucket" {
  description = "Firebase Storage bucket name"
  value       = google_firebase_storage_bucket.default.bucket_id
}

output "functions_source_bucket" {
  description = "Name of the Cloud Functions source bucket"
  value       = google_storage_bucket.functions_source.name
}
