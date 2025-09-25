# Docker Registry Sync Script for Invo MVP
# This script pushes images to a registry for remote sync

param(
    [string]$RegistryUrl = "docker.io",
    [string]$Username = "",
    [string]$Repository = "invo-mvp",
    [switch]$Push = $false,
    [switch]$Pull = $false,
    [switch]$Help
)

if ($Help) {
    Write-Host @"
Docker Registry Sync Script for Invo MVP

USAGE:
    .\scripts\sync-via-registry.ps1 [OPTIONS]

OPTIONS:
    -RegistryUrl <url>     Registry URL (default: docker.io)
    -Username <name>       Your Docker Hub username
    -Repository <name>     Repository name (default: invo-mvp)
    -Push                  Push images to registry
    -Pull                  Pull images from registry
    -Help                  Show this help message

EXAMPLES:
    # Push to Docker Hub
    .\scripts\sync-via-registry.ps1 -Push -Username "yourusername"
    
    # Pull from Docker Hub
    .\scripts\sync-via-registry.ps1 -Pull -Username "yourusername"
    
    # Use custom registry
    .\scripts\sync-via-registry.ps1 -Push -RegistryUrl "your-registry.com" -Username "yourusername"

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

# Function to login to registry
function Login-ToRegistry {
    param([string]$Registry, [string]$User)
    
    if ($Registry -eq "docker.io") {
        Write-ColorOutput "Logging into Docker Hub..." "Yellow"
        docker login
    } else {
        Write-ColorOutput "Logging into $Registry..." "Yellow"
        docker login $Registry
    }
    
    if ($LASTEXITCODE -eq 0) {
        Write-ColorOutput "Successfully logged in" "Green"
        return $true
    } else {
        Write-ColorOutput "Login failed" "Red"
        return $false
    }
}

# Function to push images
function Push-Images {
    param([string]$Registry, [string]$User, [string]$Repo)
    
    $images = @(
        @{Name="invo-mvp-server:latest"; Tag="server"},
        @{Name="invo-mvp-client:latest"; Tag="client"},
        @{Name="postgres:15-alpine"; Tag="postgres"}
    )
    
    $registryPrefix = if ($Registry -eq "docker.io") { "$User" } else { $Registry }
    
    foreach ($image in $images) {
        $newTag = "$registryPrefix/$Repo-$($image.Tag):latest"
        
        Write-ColorOutput "`nTagging $($image.Name) as $newTag" "Yellow"
        docker tag $image.Name $newTag
        
        Write-ColorOutput "Pushing $newTag..." "Yellow"
        docker push $newTag
        
        if ($LASTEXITCODE -eq 0) {
            Write-ColorOutput "Successfully pushed $newTag" "Green"
        } else {
            Write-ColorOutput "Failed to push $newTag" "Red"
        }
    }
}

# Function to pull images
function Pull-Images {
    param([string]$Registry, [string]$User, [string]$Repo)
    
    $images = @(
        @{Tag="server"; LocalName="invo-mvp-server:latest"},
        @{Tag="client"; LocalName="invo-mvp-client:latest"},
        @{Tag="postgres"; LocalName="postgres:15-alpine"}
    )
    
    $registryPrefix = if ($Registry -eq "docker.io") { "$User" } else { $Registry }
    
    foreach ($image in $images) {
        $remoteTag = "$registryPrefix/$Repo-$($image.Tag):latest"
        
        Write-ColorOutput "`nPulling $remoteTag..." "Yellow"
        docker pull $remoteTag
        
        if ($LASTEXITCODE -eq 0) {
            Write-ColorOutput "Successfully pulled $remoteTag" "Green"
            
            # Tag with local name
            docker tag $remoteTag $image.LocalName
            Write-ColorOutput "Tagged as $($image.LocalName)" "Green"
        } else {
            Write-ColorOutput "Failed to pull $remoteTag" "Red"
        }
    }
}

# Main execution
Write-ColorOutput "Docker Registry Sync Script for Invo MVP" "Cyan"
Write-ColorOutput "===========================================" "Cyan"

# Check if Docker is running
if (-not (Test-DockerRunning)) {
    Write-ColorOutput "Docker is not running. Please start Docker Desktop and try again." "Red"
    exit 1
}

# Validate parameters
if ($Push -and [string]::IsNullOrEmpty($Username)) {
    Write-ColorOutput "Username is required for push operation" "Red"
    exit 1
}

if ($Pull -and [string]::IsNullOrEmpty($Username)) {
    Write-ColorOutput "Username is required for pull operation" "Red"
    exit 1
}

if (-not $Push -and -not $Pull) {
    Write-ColorOutput "Please specify either -Push or -Pull" "Red"
    exit 1
}

# Login to registry
if (-not (Login-ToRegistry -Registry $RegistryUrl -User $Username)) {
    exit 1
}

# Execute operation
if ($Push) {
    Write-ColorOutput "`nPushing images to registry..." "Yellow"
    Push-Images -Registry $RegistryUrl -User $Username -Repository $Repository
    
    Write-ColorOutput "`nPush completed!" "Green"
    Write-ColorOutput "`nOn target device, run:" "Cyan"
    Write-ColorOutput ".\scripts\sync-via-registry.ps1 -Pull -Username `"$Username`"" "White"
    
} elseif ($Pull) {
    Write-ColorOutput "`nPulling images from registry..." "Yellow"
    Pull-Images -Registry $RegistryUrl -User $Username -Repository $Repository
    
    Write-ColorOutput "`nPull completed!" "Green"
    Write-ColorOutput "`nYou can now start the application with:" "Cyan"
    Write-ColorOutput "docker-compose -f docker-compose.dev.yml up -d" "White"
}

Write-ColorOutput "`nSync operation completed!" "Green"
