terraform {
  required_version = ">= 1.10"

  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 7.0"
    }
    google-beta = {
      source  = "hashicorp/google-beta"
      version = "~> 7.0"
    }
  }
}

provider "google" {
  project = var.project_id
  region  = var.region
}

provider "google-beta" {
  project = var.project_id
  region  = var.region
}

module "firebase_project" {
  source       = "./modules/firebase-project"
  project_id   = var.project_id
  display_name = var.project_name
}

module "auth" {
  source     = "./modules/auth"
  project_id = var.project_id

  depends_on = [module.firebase_project]
}

module "firestore" {
  source     = "./modules/firestore"
  project_id = var.project_id
  region     = var.region

  depends_on = [module.firebase_project]
}

module "storage" {
  source      = "./modules/storage"
  project_id  = var.project_id
  region      = var.region
  environment = var.environment

  depends_on = [module.firebase_project]
}

module "cloud_functions" {
  source      = "./modules/cloud-functions"
  project_id  = var.project_id
  region      = var.region
  environment = var.environment

  source_bucket = module.storage.functions_source_bucket
}

module "app_hosting" {
  source      = "./modules/app-hosting"
  project_id  = var.project_id
  region      = var.region
  environment = var.environment
  app_id      = module.firebase_project.web_app_id
  repository  = var.repository

  depends_on = [module.firebase_project]
}
