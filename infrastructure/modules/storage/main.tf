# Firebase Storage bucket for file uploads
resource "google_firebase_storage_bucket" "default" {
  provider  = google-beta
  project   = var.project_id
  bucket_id = "${var.project_id}.firebasestorage.app"
}

# Storage Security Rules
resource "google_firebaserules_ruleset" "storage" {
  provider = google-beta
  project  = var.project_id

  source {
    files {
      name    = "storage.rules"
      content = file("${path.module}/storage.rules")
    }
  }
}

resource "google_firebaserules_release" "storage" {
  provider     = google-beta
  project      = var.project_id
  name         = "firebase.storage/${var.project_id}.firebasestorage.app"
  ruleset_name = google_firebaserules_ruleset.storage.name
}

# Bucket for Cloud Functions source code (used by Terraform to deploy functions)
resource "google_storage_bucket" "functions_source" {
  name     = "${var.project_id}-functions-source-${var.environment}"
  project  = var.project_id
  location = var.region

  uniform_bucket_level_access = true
}
