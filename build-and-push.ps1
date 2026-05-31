docker context use desktop-linux
docker build -t asia-southeast1-docker.pkg.dev/balasbro-498004/microbros/microbros:latest .
if ($LASTEXITCODE -ne 0) {
    Write-Host "Build failed"
    exit 1
}
Write-Host "Build succeeded! Pushing..."
docker push asia-southeast1-docker.pkg.dev/balasbro-498004/microbros/microbros:latest
if ($LASTEXITCODE -ne 0) {
    Write-Host "Push failed"
    exit 1
}
Write-Host "Done! Image pushed to Artifact Registry."
