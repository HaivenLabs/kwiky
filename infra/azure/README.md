# Azure Terraform Deployment

This stack deploys qurl to Azure Container Apps with one public web app, one private backend app, Azure Container Registry, Log Analytics, and managed identity image pulls.

## Shape

```mermaid
flowchart LR
  Browser["Browser HTTPS"] --> WebIngress["Azure Container Apps public ingress"]
  WebIngress --> Web["web container on port 80"]
  Web -->|QURL_API_UPSTREAM=http://qurl-prod-api| Backend["backend Container App internal ingress"]
  Backend --> BackendContainer["Go API on port 8080"]
  Web -. pulls image .-> ACR["Azure Container Registry"]
  Backend -. pulls image .-> ACR
```

Azure owns public TLS at Container Apps ingress. The local HTTPS certificate setup is not used in cloud.

## Files

- `infra/azure/main.tf` creates the Azure resources.
- `infra/azure/variables.tf` defines deploy knobs and image inputs.
- `infra/azure/outputs.tf` exposes the ACR and app URLs for CI/CD.
- `.github/workflows/deploy-azure.yml` builds images, pushes them to ACR, applies Terraform, and smoke-tests the deployed app.

## Required GitHub Configuration

Create a `production` GitHub environment and configure these repository or environment secrets:

- `AZURE_CLIENT_ID`
- `AZURE_TENANT_ID`
- `AZURE_SUBSCRIPTION_ID`
- `AZURE_CLIENT_OBJECT_ID` recommended, so Terraform can grant the deployer `AcrPush` on the registry

Configure these repository or environment variables:

- `AZURE_TF_STATE_RESOURCE_GROUP`
- `AZURE_TF_STATE_STORAGE_ACCOUNT`
- `AZURE_TF_STATE_CONTAINER`
- `AZURE_TF_STATE_KEY` optional, defaults to `qurl-prod.tfstate`
- `AZURE_LOCATION` optional, defaults to `eastus2`
- `QURL_PROJECT_NAME` optional, defaults to `qurl`
- `QURL_ENVIRONMENT_NAME` optional, defaults to `prod`

Use GitHub OIDC for Azure login instead of storing an Azure client secret.

## Remote State Bootstrap

Create the Terraform state storage once before running the workflow:

```powershell
az group create --name <state-resource-group> --location eastus2
az storage account create --name <globally-unique-state-account> --resource-group <state-resource-group> --location eastus2 --sku Standard_LRS
az storage container create --name tfstate --account-name <globally-unique-state-account> --auth-mode login
```

Then put those names into the GitHub variables above.

## Deploy Flow

The workflow intentionally separates infrastructure from image publication:

1. `terraform init` uses the Azure Storage backend.
2. If no Terraform state outputs exist yet, Terraform applies with `deploy_apps=false` to create ACR and shared infrastructure without creating broken app revisions.
3. GitHub Actions logs in to ACR, builds `backend/Dockerfile` and `apps/web/Dockerfile`, and pushes both images with the Git SHA tag.
4. Terraform applies with `deploy_apps=true` and the pushed image tags.
5. The workflow smoke-tests `/healthz` and `POST /api/v1/qr/preview` through the public web origin.

Subsequent deployments skip the core-only apply and go straight to image build plus full app apply, so existing apps are not torn down between releases.

## Manual Terraform Use

Core infrastructure only:

```powershell
terraform -chdir=infra/azure init `
  -backend-config="resource_group_name=<state-resource-group>" `
  -backend-config="storage_account_name=<state-account>" `
  -backend-config="container_name=tfstate" `
  -backend-config="key=qurl-prod.tfstate"

terraform -chdir=infra/azure apply -var="deploy_apps=false"
```

Full app deploy after images exist in ACR:

```powershell
terraform -chdir=infra/azure apply `
  -var="deploy_apps=true" `
  -var="web_image=<acr>.azurecr.io/qurl-web:<tag>" `
  -var="backend_image=<acr>.azurecr.io/qurl-backend:<tag>"
```
