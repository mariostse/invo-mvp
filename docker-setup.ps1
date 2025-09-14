# Docker Setup Script for Invo Project
# Run this script in PowerShell to manage your PostgreSQL container

param(
    [Parameter(Mandatory=$false)]
    [ValidateSet("start", "stop", "restart", "remove", "logs", "status")]
    [string]$Action = "start"
)

Write-Host "🐳 Docker PostgreSQL Setup for Invo Project" -ForegroundColor Cyan
Write-Host ""

switch ($Action) {
    "start" {
        Write-Host "Starting PostgreSQL container..." -ForegroundColor Green
        
        # Check if container already exists
        $existingContainer = docker ps -a --filter "name=postgres-invo" --format "{{.Names}}"
        
        if ($existingContainer -eq "postgres-invo") {
            Write-Host "Container exists, starting it..." -ForegroundColor Yellow
            docker start postgres-invo
        } else {
            Write-Host "Creating and starting new PostgreSQL container..." -ForegroundColor Green
            docker run --name postgres-invo `
                -e POSTGRES_PASSWORD=Secretonly4me! `
                -e POSTGRES_DB=invo_db `
                -p 5432:5432 `
                -d postgres:15
        }
        
        Write-Host ""
        Write-Host "✅ PostgreSQL container started successfully!" -ForegroundColor Green
        Write-Host "📊 Database: invo_db" -ForegroundColor White
        Write-Host "🔑 Password: Secretonly4me!" -ForegroundColor White
        Write-Host "🌐 Port: 5432" -ForegroundColor White
        Write-Host ""
        Write-Host "Next steps:" -ForegroundColor Cyan
        Write-Host "1. Run: npm run db:migrate" -ForegroundColor White
        Write-Host "2. Run: npm run db:seed" -ForegroundColor White
        Write-Host "3. Run: npm run dev" -ForegroundColor White
    }
    
    "stop" {
        Write-Host "Stopping PostgreSQL container..." -ForegroundColor Yellow
        docker stop postgres-invo
        Write-Host "✅ Container stopped" -ForegroundColor Green
    }
    
    "restart" {
        Write-Host "Restarting PostgreSQL container..." -ForegroundColor Yellow
        docker restart postgres-invo
        Write-Host "✅ Container restarted" -ForegroundColor Green
    }
    
    "remove" {
        Write-Host "Removing PostgreSQL container..." -ForegroundColor Red
        docker stop postgres-invo
        docker rm postgres-invo
        Write-Host "✅ Container removed" -ForegroundColor Green
    }
    
    "logs" {
        Write-Host "Showing container logs..." -ForegroundColor Cyan
        docker logs postgres-invo
    }
    
    "status" {
        Write-Host "Container status:" -ForegroundColor Cyan
        docker ps --filter "name=postgres-invo"
    }
}

Write-Host ""
Write-Host "💡 Tip: Use -Action parameter to specify action:" -ForegroundColor Gray
Write-Host "   .\docker-setup.ps1 -Action start|stop|restart|remove|logs|status" -ForegroundColor Gray
