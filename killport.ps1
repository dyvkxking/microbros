$conns = Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue
if ($conns) {
    $conns | ForEach-Object {
        $pid = $_.OwningProcess
        if ($pid -and $pid -ne 0) {
            Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
        }
    }
    Write-Host "Killed $(@($conns).Count) process(es)"
} else {
    Write-Host "No process on 3000"
}