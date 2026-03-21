variable "project_id" {
  description = "GCP project ID"
  type        = string
}

variable "region" {
  description = "GCP region for App Hosting"
  type        = string
}

variable "environment" {
  description = "Deployment environment (dev, staging, prod)"
  type        = string
}

variable "app_id" {
  description = "Firebase web app ID"
  type        = string
}

variable "repository" {
  description = "Developer Connect repository resource name (e.g., projects/my-project/locations/us-central1/connections/my-conn/gitRepositoryLinks/my-repo)"
  type        = string
}
