# Service account for App Hosting
resource "google_service_account" "app_hosting" {
  project      = var.project_id
  account_id   = "apphosting-${var.environment}"
  display_name = "App Hosting (${var.environment})"
}

resource "google_firebase_app_hosting_backend" "default" {
  provider         = google-beta
  project          = var.project_id
  location         = var.region
  backend_id       = "frontend-${var.environment}"
  app_id           = var.app_id
  service_account  = google_service_account.app_hosting.email
  serving_locality = "GLOBAL_ACCESS"

  codebase {
    repository     = var.repository
    root_directory = "frontend"
  }

  labels = {
    environment = var.environment
  }
}
