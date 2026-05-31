#Requires -Version 5
# Deploy BalasBro.ai to Google Cloud Run
# Usage: .\scripts\deploy.ps1 -ProjectId "my-gcp-project" [-Region "asia-southeast1"]

param(
  [Parameter(Mandatory=$true)]
  [string]$ProjectId,
  [string]$Region = "asia-southeast1"
)

$ErrorActionPreference = "Stop"
$GCLOUD = "C:\Users\RaihanMbois\AppData\Local\Google\Cloud SDK\google-cloud-sdk\bin\gcloud.cmd"
$IMAGE = "$Region-docker.pkg.dev/$ProjectId/microbros/app"

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "BalasBro.ai - Cloud Run Deployment" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Project: $ProjectId" -ForegroundColor Yellow
Write-Host "Region:  $Region" -ForegroundColor Yellow
Write-Host ""

# Check Docker
Write-Host "[1/7] Checking Docker..." -ForegroundColor Green
docker --version
if ($LASTEXITCODE -ne 0) { throw "Docker not found. Please install Docker Desktop." }

# Authenticate
Write-Host "[2/7] Authenticating with gcloud..." -ForegroundColor Green
& $GCLOUD auth login --brief
if ($LASTEXITCODE -ne 0) { throw "gcloud auth failed" }

# Set project
Write-Host "[3/7] Setting project: $ProjectId..." -ForegroundColor Green
& $GCLOUD config set project $ProjectId
& $GCLOUD config set run.platform managed
& $GCLOUD config set run/region $Region

# Enable APIs
Write-Host "[4/7] Enabling required APIs..." -ForegroundColor Green
& $GCLOUD services enable run.googleapis.com artifactregistry.googleapis.com --quiet

# Configure Docker
Write-Host "[5/7] Configuring Docker auth for Artifact Registry..." -ForegroundColor Green
& $GCLOUD auth configure-docker $IMAGE --quiet

# Build and push
Write-Host "[6/7] Building and pushing Docker image..." -ForegroundColor Green
docker build -t balasbro-app --platform linux/amd64 .
if ($LASTEXITCODE -ne 0) { throw "Docker build failed" }

docker tag balasbro-app "$IMAGE"
docker push "$IMAGE"
if ($LASTEXITCODE -ne 0) { throw "Docker push failed" }

# Deploy
Write-Host "[7/7] Deploying to Cloud Run..." -ForegroundColor Green
& $GCLOUD run deploy balasbro `
  --image="$IMAGE" `
  --region=$Region `
  --platform=managed `
  --allow-unauthenticated `
  --port=8080 `
  --memory=1Gi `
  --cpu=1 `
  --min-instances=0 `
  --max-instances=10 `
  --concurrency=80 `
  --timeout=60s

# Get service URL
$SERVICE_URL = & $GCLOUD run services describe balasbro --region=$Region --format="value(status.url)"
$SERVICE_URL = $SERVICE_URL.Trim()

Write-Host ""
Write-Host "============================================" -ForegroundColor Green
Write-Host " Deployed successfully!" -ForegroundColor Green
Write-Host ""
Write-Host " Service URL: $SERVICE_URL" -ForegroundColor White
Write-Host ""
Write-Host " Next steps:" -ForegroundColor Yellow
Write-Host "  1. Set env vars:" -ForegroundColor Yellow
Write-Host "     NEXT_PUBLIC_APP_URL=$SERVICE_URL" -ForegroundColor White
Write-Host ""
Write-Host "  2. In Meta Developer Console, set webhook URL to:" -ForegroundColor Yellow
Write-Host "     $SERVICE_URL/api/webhook/wa" -ForegroundColor White
Write-Host "============================================" -ForegroundColor Cyan
