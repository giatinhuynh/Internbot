resource "google_firestore_database" "default" {
  project     = var.project_id
  name        = "(default)"
  location_id = var.region
  type        = "FIRESTORE_NATIVE"
}

# Security Rules
resource "google_firebaserules_ruleset" "firestore" {
  provider = google-beta
  project  = var.project_id

  source {
    files {
      name    = "firestore.rules"
      content = file("${path.module}/firestore.rules")
    }
  }
}

resource "google_firebaserules_release" "firestore" {
  provider     = google-beta
  project      = var.project_id
  name         = "cloud.firestore"
  ruleset_name = google_firebaserules_ruleset.firestore.name
}

# Add Firestore indexes as needed:
# resource "google_firestore_index" "example" {
#   project    = var.project_id
#   database   = google_firestore_database.default.name
#   collection = "resources"
#
#   fields {
#     field_path = "organisationId"
#     order      = "ASCENDING"
#   }
#   fields {
#     field_path = "createdAt"
#     order      = "DESCENDING"
#   }
# }
