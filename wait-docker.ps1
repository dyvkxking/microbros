# Wait for Docker Desktop to be ready
Write-Host "Waiting for Docker Desktop..."
$i = 0
while ($i -lt 18) {
    try {
        $result = docker info 2>&1
        if ($LASTEXITCODE -eq 0) {
            Write-Host "Docker is ready!"
            exit 0
        }
    } catch {}
    $i++
    Write-Host "Attempt $i/18..."
    Start-Sleep 10
}
Write-Host "Docker did not become ready in time."
exit 1
