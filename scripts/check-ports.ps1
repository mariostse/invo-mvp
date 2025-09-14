param(
  [int[]]$Ports = @(3000,5000)
)

foreach ($p in $Ports) {
  Write-Host "--- Port $p ---" -ForegroundColor Cyan
  try {
    Get-NetTCPConnection -LocalPort $p -ErrorAction Stop | Select-Object LocalAddress, LocalPort, State, OwningProcess | Format-Table -AutoSize
  } catch {
    Write-Host "No listeners" -ForegroundColor DarkGray
  }
}


