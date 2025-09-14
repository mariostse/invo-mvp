# Docker Development Environment Manager for Invo
# Usage: .\docker-dev.ps1 [command]

param(
    [Parameter(Position=0)]
    [ValidateSet("start", "stop", "restart", "build", "clean", "logs", "status", "shell", "help")]
    [string]$Command = "help",
    
    [Parameter()]
    [ValidateSet("server", "client", "postgres")]
    [string]$Service,
    
    [Parameter()]
    [switch]$Follow,
    
    [Parameter()]
    [switch]$Build
)

$ComposeFile = "docker-compose.dev.yml"
$ProjectName = "invo-dev"

function Write-Header {
    param([string]$Title)
    Write-Host ""
    Write-Host "🚀 $Title" -ForegroundColor Cyan
    Write-Host ("=" * ($Title.Length + 4)) -ForegroundColor Cyan
}

function Write-Success {
    param([string]$Message)
    Write-Host "✅ $Message" -ForegroundColor Green
}

function Write-Info {
    param([string]$Message)
    Write-Host "ℹ️  $Message" -ForegroundColor Blue
}

function Write-Warning {
    param([string]$Message)
    Write-Host "⚠️  $Message" -ForegroundColor Yellow
}

function Write-Error {
    param([string]$Message)
    Write-Host "❌ $Message" -ForegroundColor Red
}

function Test-DockerRunning {
    try {
        docker info | Out-Null
        return $true
    }
    catch {
        Write-Error "Docker is not running. Please start Docker Desktop."
        return $false
    }
}

function Start-Environment {
    Write-Header "Starting Invo Development Environment"
    
    if (-not (Test-DockerRunning)) { return }
    
    if ($Build) {
        Write-Info "Building containers..."
        docker compose -f $ComposeFile -p $ProjectName build --no-cache
    }
    
    Write-Info "Starting services..."
    docker compose -f $ComposeFile -p $ProjectName up -d
    
    Write-Info "Waiting for services to be healthy..."
    Start-Sleep 5
    
    # Check service status
    $services = @("postgres", "server", "client")
    foreach ($service in $services) {
        $status = docker compose -f $ComposeFile -p $ProjectName ps --format json $service | ConvertFrom-Json
        if ($status.State -eq "running") {
            Write-Success "$service is running"
        } else {
            Write-Warning "$service status: $($status.State)"
        }
    }
    
    Write-Success "Development environment started!"
    Write-Info "Access points:"
    Write-Host "  • Frontend: http://localhost:3000" -ForegroundColor White
    Write-Host "  • Backend:  http://localhost:5000" -ForegroundColor White
    Write-Host "  • Database: localhost:5432" -ForegroundColor White
    Write-Info "Use '.\docker-dev.ps1 logs' to view logs"
    Write-Info "Use '.\docker-dev.ps1 logs -Service <service> -Follow' to follow specific service logs"
}

function Stop-Environment {
    Write-Header "Stopping Invo Development Environment"
    
    if (-not (Test-DockerRunning)) { return }
    
    Write-Info "Stopping services..."
    docker compose -f $ComposeFile -p $ProjectName down
    
    Write-Success "Development environment stopped!"
}

function Restart-Environment {
    Write-Header "Restarting Invo Development Environment"
    Stop-Environment
    Start-Sleep 2
    Start-Environment
}

function Build-Environment {
    Write-Header "Building Invo Development Environment"
    
    if (-not (Test-DockerRunning)) { return }
    
    Write-Info "Stopping existing containers..."
    docker compose -f $ComposeFile -p $ProjectName down
    
    Write-Info "Building containers..."
    docker compose -f $ComposeFile -p $ProjectName build --no-cache
    
    Write-Success "Build completed!"
    Write-Info "Use '.\docker-dev.ps1 start' to start the environment"
}

function Clean-Environment {
    Write-Header "Cleaning Invo Development Environment"
    
    if (-not (Test-DockerRunning)) { return }
    
    Write-Warning "This will remove all containers, volumes, and images for this project."
    $confirm = Read-Host "Are you sure? (y/N)"
    
    if ($confirm -eq "y" -or $confirm -eq "Y") {
        Write-Info "Stopping and removing containers..."
        docker compose -f $ComposeFile -p $ProjectName down --volumes --rmi all
        
        Write-Info "Removing unused Docker resources..."
        docker system prune -f
        
        Write-Success "Environment cleaned!"
    } else {
        Write-Info "Clean operation cancelled."
    }
}

function Show-Logs {
    Write-Header "Viewing Logs"
    
    if (-not (Test-DockerRunning)) { return }
    
    if ($Service) {
        Write-Info "Showing logs for $Service..."
        if ($Follow) {
            docker compose -f $ComposeFile -p $ProjectName logs -f $Service
        } else {
            docker compose -f $ComposeFile -p $ProjectName logs --tail=50 $Service
        }
    } else {
        Write-Info "Showing logs for all services..."
        if ($Follow) {
            docker compose -f $ComposeFile -p $ProjectName logs -f
        } else {
            docker compose -f $ComposeFile -p $ProjectName logs --tail=20
        }
    }
}

function Show-Status {
    Write-Header "Environment Status"
    
    if (-not (Test-DockerRunning)) { return }
    
    Write-Info "Container Status:"
    docker compose -f $ComposeFile -p $ProjectName ps
    
    Write-Info "Resource Usage:"
    docker stats --no-stream --format "table {{.Container}}\t{{.CPUPerc}}\t{{.MemUsage}}\t{{.NetIO}}"
}

function Open-Shell {
    Write-Header "Opening Shell"
    
    if (-not (Test-DockerRunning)) { return }
    
    if (-not $Service) {
        $Service = "server"
        Write-Info "No service specified, defaulting to server"
    }
    
    Write-Info "Opening shell in $Service container..."
    docker compose -f $ComposeFile -p $ProjectName exec $Service sh
}

function ShowHelp {
    Write-Header "Invo Docker Development Environment"
    
    Write-Host "USAGE:" -ForegroundColor Yellow
    Write-Host "  .\docker-dev.ps1 [command] [options]" -ForegroundColor White
    Write-Host ""
    Write-Host "COMMANDS:" -ForegroundColor Yellow
    Write-Host "  start     Start the development environment" -ForegroundColor White
    Write-Host "  stop      Stop the development environment" -ForegroundColor White
    Write-Host "  restart   Restart the development environment" -ForegroundColor White
    Write-Host "  build     Build/rebuild all containers" -ForegroundColor White
    Write-Host "  clean     Remove all containers, volumes, and images" -ForegroundColor White
    Write-Host "  logs      View logs from services" -ForegroundColor White
    Write-Host "  status    Show status of all services" -ForegroundColor White
    Write-Host "  shell     Open shell in a container" -ForegroundColor White
    Write-Host "  help      Show this help message" -ForegroundColor White
    Write-Host ""
    Write-Host "OPTIONS:" -ForegroundColor Yellow
    Write-Host "  -Service [name]   Specify service: server, client, postgres" -ForegroundColor White
    Write-Host "  -Follow          Follow logs in real-time" -ForegroundColor White
    Write-Host "  -Build           Force rebuild when starting" -ForegroundColor White
    Write-Host ""
    Write-Host "EXAMPLES:" -ForegroundColor Yellow
    Write-Host "  .\docker-dev.ps1 start                    # Start environment" -ForegroundColor Gray
    Write-Host "  .\docker-dev.ps1 start -Build             # Start with rebuild" -ForegroundColor Gray
    Write-Host "  .\docker-dev.ps1 logs -Service server     # View server logs" -ForegroundColor Gray
    Write-Host "  .\docker-dev.ps1 logs -Follow             # Follow all logs" -ForegroundColor Gray
    Write-Host "  .\docker-dev.ps1 shell -Service client    # Open client shell" -ForegroundColor Gray
    Write-Host ""
    Write-Host "ACCESS POINTS:" -ForegroundColor Yellow
    Write-Host "  Frontend:  http://localhost:3000" -ForegroundColor Green
    Write-Host "  Backend:   http://localhost:5000" -ForegroundColor Green
    Write-Host "  Database:  localhost:5432" -ForegroundColor Green
}

# Main execution
switch ($Command) {
    "start"   { Start-Environment }
    "stop"    { Stop-Environment }
    "restart" { Restart-Environment }
    "build"   { Build-Environment }
    "clean"   { Clean-Environment }
    "logs"    { Show-Logs }
    "status"  { Show-Status }
    "shell"   { Open-Shell }
    "help"    { ShowHelp }
    default   { ShowHelp }
}
