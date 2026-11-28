variable "project_name" {
  description = "Short lowercase project name used in Azure resource names."
  type        = string
  default     = "qurl"

  validation {
    condition     = can(regex("^[a-z][a-z0-9-]{1,18}[a-z0-9]$", var.project_name))
    error_message = "project_name must be 3-20 chars, start with a letter, and contain only lowercase letters, numbers, and hyphens."
  }
}

variable "environment_name" {
  description = "Short lowercase environment name used in Azure resource names and tags."
  type        = string
  default     = "prod"

  validation {
    condition     = can(regex("^[a-z][a-z0-9-]{1,18}[a-z0-9]$", var.environment_name))
    error_message = "environment_name must be 3-20 chars, start with a letter, and contain only lowercase letters, numbers, and hyphens."
  }
}

variable "location" {
  description = "Azure region for all resources."
  type        = string
  default     = "eastus2"
}

variable "resource_group_name" {
  description = "Optional existing or desired resource group name. Defaults to project/environment naming."
  type        = string
  default     = null
}

variable "deploy_apps" {
  description = "Set false to create core Azure resources before container images exist."
  type        = bool
  default     = true
}

variable "web_image" {
  description = "Fully qualified web container image, for example myacr.azurecr.io/qurl-web:sha."
  type        = string
  default     = null
}

variable "backend_image" {
  description = "Fully qualified backend container image, for example myacr.azurecr.io/qurl-backend:sha."
  type        = string
  default     = null
}

variable "deployer_principal_id" {
  description = "Optional object ID for the CI/CD identity that pushes images to ACR."
  type        = string
  default     = null
}

variable "web_container_port" {
  description = "Port the web container listens on in Azure. TLS terminates at Azure Container Apps ingress."
  type        = number
  default     = 80
}

variable "backend_container_port" {
  description = "Port the backend API container listens on."
  type        = number
  default     = 8080
}

variable "web_min_replicas" {
  description = "Minimum web replicas."
  type        = number
  default     = 0
}

variable "web_max_replicas" {
  description = "Maximum web replicas."
  type        = number
  default     = 3
}

variable "backend_min_replicas" {
  description = "Minimum backend replicas."
  type        = number
  default     = 0
}

variable "backend_max_replicas" {
  description = "Maximum backend replicas."
  type        = number
  default     = 3
}

variable "web_cpu" {
  description = "vCPU allocated to the web container."
  type        = number
  default     = 0.25
}

variable "web_memory" {
  description = "Memory allocated to the web container."
  type        = string
  default     = "0.5Gi"
}

variable "backend_cpu" {
  description = "vCPU allocated to the backend container."
  type        = number
  default     = 0.25
}

variable "backend_memory" {
  description = "Memory allocated to the backend container."
  type        = string
  default     = "0.5Gi"
}

variable "tags" {
  description = "Additional Azure tags applied to resources."
  type        = map(string)
  default     = {}
}
