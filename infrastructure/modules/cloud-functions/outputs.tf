output "function_urls" {
  description = "URLs of deployed Cloud Functions"
  value       = {}
  # value = {
  #   api = google_cloudfunctions2_function.api.url
  # }
}

output "service_account_email" {
  description = "Email of the Cloud Functions service account"
  value       = google_service_account.functions.email
}
