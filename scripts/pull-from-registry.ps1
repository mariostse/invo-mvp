# Pull Docker Images from Registry Script for Invo MVP
# This script pulls images from Docker Hub registry

param(
    [string]$Username = "mariostse",
    [switch]$StartServices = $false,
    [switch]$Help
)

if ($Help) {
    Write-Host @"
Pull Docker Images from Registry Script for Invo MVP

USAGE:
    .\scripts\pull-from-registry.ps1 [OPTIONS]

OPTIONS:
    -Username <name>       Docker Hub username (default: mariostse)
    -StartServices         Start the services after pulling images
    -Help                  Show this help message

EXAMPLES:
    # Pull images only
    .\scripts\pull-from-registry.ps1
    
    # Pull and start services
    .\scripts\pull-from-registry.ps1 -StartServices
    
    # Use different username
    .\scripts\pull-from-registry.ps1 -Username "yourusername"

"@
    exit 0
}

# Set error action preference
$ErrorActionPreference = "Stop"

# Function to write colored output
function Write-ColorOutput {
    param(
        [string]$Message,
        [string]$Color = "White"
    )
    Write-Host $Message -ForegroundColor $Color
}

# Function to check if Docker is running
function Test-DockerRunning {
    try {
        docker info | Out-Null
        return $true
    }
    catch {
        return $false
    }
}

# Function to start services
function Start-InvoServices {
    Write-ColorOutput "`nStarting Invo MVP Services..." "Yellow"
    Write-ColorOutput "=================================" "Yellow"
    
    if (-not (Test-Path "docker-compose.dev.yml")) {
        Write-ColorOutput "docker-compose.dev.yml not found in current directory." "Red"
        Write-ColorOutput "Make sure you're in the project root directory." "Cyan"
        return $false
    }
    
    try {
        Write-ColorOutput "Starting services with docker-compose..." "White"
        
        # Use docker compose (newer syntax) or docker-compose (older syntax)
        $composeCmd = if (docker compose version 2>$null) { "docker compose" } else { "docker-compose" }
        
        Invoke-Expression "$composeCmd -f docker-compose.dev.yml up -d"
        
        if ($LASTEXITCODE -eq 0) {
            Write-ColorOutput "Services started successfully!" "Green"
            Write-ColorOutput "`nApplication URLs:" "Cyan"
            Write-ColorOutput "  - Frontend: http://localhost:3000" "White"
            Write-ColorOutput "  - Backend API: http://localhost:8000" "White"
            Write-ColorOutput "  - Database: localhost:5432" "White"
            
            Write-ColorOutput "`nService Status:" "Cyan"
            Invoke-Expression "$composeCmd -f docker-compose.dev.yml ps"
            
            return $true
        } else {
            Write-ColorOutput "Failed to start services" "Red"
            return $false
        }
    }
    catch {
        Write-ColorOutput "Error starting services: $($_.Exception.Message)" "Red"
        return $false
    }
}

# Main execution
Write-ColorOutput "Pull Docker Images from Registry Script for Invo MVP" "Cyan"
Write-ColorOutput "=====================================================" "Cyan"

# Check if Docker is running
if (-not (Test-DockerRunning)) {
    Write-ColorOutput "Docker is not running. Please start Docker Desktop and try again." "Red"
    exit 1
}

Write-ColorOutput "Docker is running" "Green"

# Define images to pull
$images = @(
    @{Name="$Username/invo-mvp-server:latest"; LocalName="invo-mvp-server:latest"; Description="PHP/Laravel Backend"},
    @{Name="$Username/invo-mvp-client:latest"; LocalName="invo-mvp-client:latest"; Description="React Frontend"},
    @{Name="$Username/invo-mvp-postgres:latest"; LocalName="postgres:15-alpine"; Description="PostgreSQL Database"}
)

Write-ColorOutput "`nPulling Docker Images..." "Yellow"
Write-ColorOutput "=========================" "Yellow"

$pulledCount = 0
$failedCount = 0

foreach ($image in $images) {
    Write-ColorOutput "`nPulling: $($image.Name)" "White"
    Write-ColorOutput "  Description: $($image.Description)" "Gray"
    
    try {
        docker pull $image.Name
        
        if ($LASTEXITCODE -eq 0) {
            Write-ColorOutput "  Successfully pulled" "Green"
            
            # Tag with local name
            docker tag $image.Name $image.LocalName
            Write-ColorOutput "  Tagged as $($image.LocalName)" "Green"
            $pulledCount++
        } else {
            Write-ColorOutput "  Pull failed" "Red"
            $failedCount++
        }
    }
    catch {
        Write-ColorOutput "  Pull error: $($_.Exception.Message)" "Red"
        $failedCount++
    }
}

# Summary
Write-ColorOutput "`nPull Summary" "Cyan"
Write-ColorOutput "=============" "Cyan"
Write-ColorOutput "Successfully pulled: $pulledCount images" "Green"

if ($failedCount -gt 0) {
    Write-ColorOutput "Failed pulls: $failedCount" "Red"
}

# Show pulled images
Write-ColorOutput "`nPulled Images:" "Cyan"
docker images --format "table {{.Repository}}:{{.Tag}}\t{{.Size}}\t{{.CreatedAt}}" | Select-String "invo-mvp|postgres" | ForEach-Object {
    Write-ColorOutput "  $($_)" "White"
}

# Start services if requested
if ($StartServices) {
    Start-InvoServices
} else {
    Write-ColorOutput "`nNext Steps:" "Cyan"
    Write-ColorOutput "1. Copy your project source code to this device" "White"
    Write-ColorOutput "2. Navigate to the project directory" "White"
    Write-ColorOutput "3. Run: docker-compose -f docker-compose.dev.yml up -d" "White"
    Write-ColorOutput "4. Access the application at http://localhost:3000" "White"
    
    Write-ColorOutput "`nTip: Use -StartServices flag to automatically start the services" "Yellow"
}

Write-ColorOutput "`nPull process completed!" "Green"
