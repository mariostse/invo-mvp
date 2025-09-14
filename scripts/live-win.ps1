$ErrorActionPreference = "Stop"

Write-Host "🔧 Cleaning existing Node processes" -ForegroundColor Yellow
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force

Write-Host "🔍 Checking ports 3000 and 5000" -ForegroundColor Yellow
try { Get-NetTCPConnection -LocalPort 3000 -ErrorAction Stop | Out-Null; Write-Host "Port 3000 busy" -ForegroundColor Red } catch { Write-Host "Port 3000 free" -ForegroundColor Green }
try { Get-NetTCPConnection -LocalPort 5000 -ErrorAction Stop | Out-Null; Write-Host "Port 5000 busy" -ForegroundColor Red } catch { Write-Host "Port 5000 free" -ForegroundColor Green }

Write-Host "🐘 Ensuring Postgres Docker container is running" -ForegroundColor Yellow
& .\docker-setup.ps1 -Action start

Write-Host "🗄️ Running migrations and seeds" -ForegroundColor Yellow
Push-Location server
npm run db:migrate
npm run db:seed
Pop-Location

Write-Host "🚀 Starting dev servers (backend + frontend)" -ForegroundColor Green
npm run dev


