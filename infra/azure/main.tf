locals {
  raw_name            = lower("${var.project_name}-${var.environment_name}")
  normalized_name     = replace(local.raw_name, "/[^a-z0-9-]/", "-")
  compact_name        = replace(local.normalized_name, "/-+/", "-")
  name_prefix         = trimsuffix(substr(local.compact_name, 0, 20), "-")
  resource_group_name = coalesce(var.resource_group_name, "${local.name_prefix}-rg")

  acr_name              = substr(replace("${local.name_prefix}${random_string.suffix.result}", "-", ""), 0, 50)
  backend_app_name      = substr("${local.name_prefix}-api", 0, 32)
  web_app_name          = substr("${local.name_prefix}-web", 0, 32)
  container_env_name    = substr("${local.name_prefix}-cae", 0, 32)
  managed_identity_name = substr("${local.name_prefix}-apps-id", 0, 32)
  log_workspace_name    = substr("${local.name_prefix}-logs", 0, 63)

  tags = merge(
    {
      app         = var.project_name
      environment = var.environment_name
      managed-by  = "terraform"
    },
    var.tags
  )
}

resource "random_string" "suffix" {
  length  = 6
  lower   = true
  numeric = true
  special = false
  upper   = false
}

resource "azurerm_resource_group" "main" {
  name     = local.resource_group_name
  location = var.location
  tags     = local.tags
}

resource "azurerm_log_analytics_workspace" "main" {
  name                = local.log_workspace_name
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name
  sku                 = "PerGB2018"
  retention_in_days   = 30
  tags                = local.tags
}

resource "azurerm_container_registry" "main" {
  name                          = local.acr_name
  resource_group_name           = azurerm_resource_group.main.name
  location                      = azurerm_resource_group.main.location
  sku                           = "Basic"
  admin_enabled                 = false
  public_network_access_enabled = true
  tags                          = local.tags
}

resource "azurerm_user_assigned_identity" "apps" {
  name                = local.managed_identity_name
  resource_group_name = azurerm_resource_group.main.name
  location            = azurerm_resource_group.main.location
  tags                = local.tags
}

resource "azurerm_role_assignment" "acr_pull" {
  scope                            = azurerm_container_registry.main.id
  role_definition_name             = "AcrPull"
  principal_id                     = azurerm_user_assigned_identity.apps.principal_id
  skip_service_principal_aad_check = true
}

resource "azurerm_role_assignment" "acr_push_deployer" {
  count = length(trimspace(coalesce(var.deployer_principal_id, ""))) > 0 ? 1 : 0

  scope                            = azurerm_container_registry.main.id
  role_definition_name             = "AcrPush"
  principal_id                     = var.deployer_principal_id
  skip_service_principal_aad_check = true
}

resource "azurerm_container_app_environment" "main" {
  name                       = local.container_env_name
  location                   = azurerm_resource_group.main.location
  resource_group_name        = azurerm_resource_group.main.name
  log_analytics_workspace_id = azurerm_log_analytics_workspace.main.id
  tags                       = local.tags
}

resource "azurerm_container_app" "backend" {
  count = var.deploy_apps ? 1 : 0

  name                         = local.backend_app_name
  container_app_environment_id = azurerm_container_app_environment.main.id
  resource_group_name          = azurerm_resource_group.main.name
  revision_mode                = "Single"
  tags                         = local.tags

  identity {
    type         = "UserAssigned"
    identity_ids = [azurerm_user_assigned_identity.apps.id]
  }

  registry {
    server   = azurerm_container_registry.main.login_server
    identity = azurerm_user_assigned_identity.apps.id
  }

  ingress {
    external_enabled = false
    target_port      = var.backend_container_port
    transport        = "auto"

    traffic_weight {
      latest_revision = true
      percentage      = 100
    }
  }

  template {
    min_replicas = var.backend_min_replicas
    max_replicas = var.backend_max_replicas

    container {
      name   = "backend"
      image  = var.backend_image
      cpu    = var.backend_cpu
      memory = var.backend_memory

      env {
        name  = "QURL_LISTEN_ADDR"
        value = ":${var.backend_container_port}"
      }
    }
  }

  lifecycle {
    precondition {
      condition     = var.backend_image != null && length(trimspace(var.backend_image)) > 0
      error_message = "backend_image is required when deploy_apps is true."
    }
  }

  depends_on = [azurerm_role_assignment.acr_pull]
}

resource "azurerm_container_app" "web" {
  count = var.deploy_apps ? 1 : 0

  name                         = local.web_app_name
  container_app_environment_id = azurerm_container_app_environment.main.id
  resource_group_name          = azurerm_resource_group.main.name
  revision_mode                = "Single"
  tags                         = local.tags

  identity {
    type         = "UserAssigned"
    identity_ids = [azurerm_user_assigned_identity.apps.id]
  }

  registry {
    server   = azurerm_container_registry.main.login_server
    identity = azurerm_user_assigned_identity.apps.id
  }

  ingress {
    allow_insecure_connections = false
    external_enabled           = true
    target_port                = var.web_container_port
    transport                  = "auto"

    traffic_weight {
      latest_revision = true
      percentage      = 100
    }
  }

  template {
    min_replicas = var.web_min_replicas
    max_replicas = var.web_max_replicas

    container {
      name   = "web"
      image  = var.web_image
      cpu    = var.web_cpu
      memory = var.web_memory

      env {
        name  = "QURL_API_UPSTREAM"
        value = "http://${local.backend_app_name}"
      }

      env {
        name  = "NGINX_ENVSUBST_FILTER"
        value = "^QURL_API_UPSTREAM$"
      }
    }
  }

  lifecycle {
    precondition {
      condition     = var.web_image != null && length(trimspace(var.web_image)) > 0
      error_message = "web_image is required when deploy_apps is true."
    }
  }

  depends_on = [
    azurerm_container_app.backend,
    azurerm_role_assignment.acr_pull,
  ]
}
