variable "project_id" {
  description = "GCP project ID"
  type        = string
}

variable "project_name" {
  description = "Human-readable project name for Firebase web app"
  type        = string
}

variable "region" {
  description = "GCP region for resources"
  type        = string
}

variable "environment" {
  description = "Deployment environment (dev, staging, prod)"
  type        = string

  validation {
    condition     = contains(["dev", "staging", "prod"], var.environment)
    error_message = "Environment must be one of: dev, staging, prod."
  }
}

variable "repository" {
  description = "Developer Connect repository resource name for App Hosting (e.g., projects/my-project/locations/us-central1/connections/my-conn/gitRepositoryLinks/my-repo)"
  type        = string
}
