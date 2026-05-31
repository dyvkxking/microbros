# Build and push via GCS workaround
Write-Host "Waiting for Docker..."

$i = 0
while ($i -lt 30) {
    try {
        docker info2>&1 | Out-Null
        if ($LASTEXITCODE -eq 0) { Write-Host "Docker ready!"; break }
    } catch {}
    $i++
    Write-Host "Attempt $i/30..."
    Start-Sleep 5
}
if ($i -ge 30) { Write-Host "Docker not ready"; exit 1 }

# Build locally
Write-Host "Building Docker image..."
docker build -t microbros:latest .
if ($LASTEXITCODE -ne 0) { exit 1 }

# Save to tar
Write-Host "Saving image to tar..."
docker save -o microbros-image.tar microbros:latest

# Upload to GCS
Write-Host "Uploading to GCS..."
$gcloud = "C:\Users\RaihanMbois\AppData\Local\Google\Cloud SDK\google-cloud-sdk\bin\gcloud"
& $gcloud auth activate-service-account --key-file=(Get-Content "$env:APPDATA\gcloud\application_default_credentials.json" -ErrorAction SilentlyContinue | ConvertFrom-Json | ConvertTo-Json -Compress 2>$null)
& $gcloud config set project balasbro-498004
if ($LASTEXITCODE -ne 0) {
    # Fallback: use current user credentials
    & $gcloud config set auth/credential_file_override ""
}
gsutil cp microbros-image.tar gs://balasbro-498004-cloudbuild-source/microbros-image.tar
if ($LASTEXITCODE -ne 0) { Write-Host "GCS upload failed"; exit 1 }

# Import to Artifact Registry
Write-Host "Importing to Artifact Registry..."
& $gcloud artifacts docker images import \
    --source=gs://balasbro-498004-cloudbuild-source/microbros-image.tar \
    --repo=microbros \
    --location=asia-southeast1 \
    --image=microbros:latest
if ($LASTEXITCODE -ne 0) { Write-Host "Import failed"; exit 1 }

Write-Host "Done!"
