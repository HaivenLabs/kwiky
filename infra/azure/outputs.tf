output "resource_group_name" {
  description = "Azure resource group name."
  value       = azurerm_resource_group.main.name
}

output "acr_name" {
  description = "Azure Container Registry name."
  value       = azurerm_container_registry.main.name
}

output "acr_login_server" {
  description = "Azure Container Registry login server."
  value       = azurerm_container_registry.main.login_server
}

output "container_app_environment_name" {
  description = "Azure Container Apps environment name."
  value       = azurerm_container_app_environment.main.name
}

output "backend_app_name" {
  description = "Backend Container App name."
  value       = local.backend_app_name
}

output "backend_internal_url" {
  description = "Internal URL used by the web app to reach the backend."
  value       = var.deploy_apps ? "http://${azurerm_container_app.backend[0].name}" : null
}

output "web_app_name" {
  description = "Web Container App name."
  value       = local.web_app_name
}

output "web_fqdn" {
  description = "Stable ingress FQDN for the web Container App."
  value       = var.deploy_apps ? try(azurerm_container_app.web[0].ingress[0].fqdn, null) : null
}

output "web_latest_revision_fqdn" {
  description = "Latest revision FQDN for the web Container App."
  value       = var.deploy_apps ? azurerm_container_app.web[0].latest_revision_fqdn : null
}

output "web_url" {
  description = "HTTPS URL for the web Container App."
  value       = var.deploy_apps ? "https://${coalesce(try(azurerm_container_app.web[0].ingress[0].fqdn, null), azurerm_container_app.web[0].latest_revision_fqdn)}" : null
}
