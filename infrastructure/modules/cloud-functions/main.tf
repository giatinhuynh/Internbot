# Service account for Cloud Functions
resource "google_service_account" "functions" {
  project      = var.project_id
  account_id   = "cf-${var.environment}"
  display_name = "Cloud Functions (${var.environment})"
}

# Grant Firestore access to the functions service account
resource "google_project_iam_member" "functions_firestore" {
  project = var.project_id
  role    = "roles/datastore.user"
  member  = "serviceAccount:${google_service_account.functions.email}"
}

# Grant Cloud Storage access
resource "google_project_iam_member" "functions_storage" {
  project = var.project_id
  role    = "roles/storage.objectUser"
  member  = "serviceAccount:${google_service_account.functions.email}"
}

# Example Cloud Function deployed via Terraform:
#
# data "archive_file" "functions" {
#   type        = "zip"
#   source_dir  = "${path.root}/../backend/dist"
#   output_path = "/tmp/functions-source.zip"
# }
#
# resource "google_storage_bucket_object" "functions_source" {
#   name   = "functions-${data.archive_file.functions.output_md5}.zip"
#   bucket = var.source_bucket
#   source = data.archive_file.functions.output_path
# }
#
# resource "google_cloudfunctions2_function" "healthcheck" {
#   name     = "healthcheck-${var.environment}"
#   project  = var.project_id
#   location = var.region
#
#   build_config {
#     runtime     = "nodejs22"
#     entry_point = "healthcheck"
#     source {
#       storage_source {
#         bucket = var.source_bucket
#         object = google_storage_bucket_object.functions_source.name
#       }
#     }
#   }
#
#   service_config {
#     available_memory      = "256Mi"
#     timeout_seconds       = 60
#     service_account_email = google_service_account.functions.email
#
#     environment_variables = {
#       ENVIRONMENT = var.environment
#     }
#   }
# }
#
# resource "google_cloud_run_service_iam_member" "healthcheck_public" {
#   project  = var.project_id
#   location = var.region
#   service  = google_cloudfunctions2_function.healthcheck.name
#   role     = "roles/run.invoker"
#   member   = "allUsers"
# }
