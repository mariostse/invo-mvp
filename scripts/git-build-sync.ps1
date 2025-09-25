# Git-Based Build Sync Script for Invo MVP
# This script syncs builds using Git and automated builds

param(
    [string]$GitRemote = "",
    [string]$Branch = "main",
    [switch]$Push = $false,
    [switch]$Pull = $false,
    [switch]$Build = $false,
    [switch]$Help
)

if ($Help) {
    Write-Host @"
Git-Based Build Sync Script for Invo MVP

USAGE:
    .\scripts\git-build-sync.ps1 [OPTIONS]

OPTIONS:
    -GitRemote <url>       Git repository URL
    -Branch <name>         Git branch name (default: main)
    -Push                  Push code and trigger build
    -Pull                  Pull code and build locally
    -Build                 Build images after pull
    -Help                  Show this help message

EXAMPLES:
    # Push code to trigger remote build
    .\scripts\git-build-sync.ps1 -Push -GitRemote "https://github.com/username/invo-mvp.git"
    
    # Pull and build on target device
    .\scripts\git-build-sync.ps1 -Pull -Build -GitRemote "https://github.com/username/invo-mvp.git"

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

# Function to check if Git is available
function Test-GitAvailable {
    try {
        git --version | Out-Null
        return $true
    }
    catch {
        return $false
    }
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

# Function to push code and trigger build
function Push-CodeAndBuild {
    param([string]$Remote, [string]$BranchName)
    
    Write-ColorOutput "Pushing code to Git repository..." "Yellow"
    
    # Add all changes
    git add .
    
    # Commit changes
    $commitMessage = "Docker build sync - $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
    git commit -m $commitMessage
    
    # Push to remote
    git push origin $BranchName
    
    if ($LASTEXITCODE -eq 0) {
        Write-ColorOutput "Code pushed successfully" "Green"
        
        # Create GitHub Actions workflow if it doesn't exist
        $workflowDir = ".github\workflows"
        if (-not (Test-Path $workflowDir)) {
            New-Item -ItemType Directory -Path $workflowDir -Force | Out-Null
        }
        
        $workflowFile = "$workflowDir\docker-build.yml"
        if (-not (Test-Path $workflowFile)) {
            Write-ColorOutput "Creating GitHub Actions workflow..." "Yellow"
            
            $workflowContent = @"
name: Docker Build and Push

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  build:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Set up Docker Buildx
      uses: docker/setup-buildx-action@v2
    
    - name: Build and push client image
      uses: docker/build-push-action@v4
      with:
        context: ./client
        file: ./client/Dockerfile.dev
        push: true
        tags: ghcr.io/\${{ github.repository_owner }}/invo-mvp-client:latest
    
    - name: Build and push server image
      uses: docker/build-push-action@v4
      with:
        context: ./php-backend
        file: ./php-backend/Dockerfile.dev
        push: true
        tags: ghcr.io/\${{ github.repository_owner }}/invo-mvp-server:latest
    
    - name: Build and push postgres image
      uses: docker/build-push-action@v4
      with:
        context: .
        file: ./Dockerfile.postgres
        push: true
        tags: ghcr.io/\${{ github.repository_owner }}/invo-mvp-postgres:latest
"@
            
            $workflowContent | Out-File -FilePath $workflowFile -Encoding UTF8
            Write-ColorOutput "GitHub Actions workflow created" "Green"
        }
        
        return $true
    } else {
        Write-ColorOutput "Failed to push code" "Red"
        return $false
    }
}

# Function to pull code and build
function Pull-CodeAndBuild {
    param([string]$Remote, [string]$BranchName, [bool]$ShouldBuild)
    
    Write-ColorOutput "Pulling code from Git repository..." "Yellow"
    
    # Pull latest changes
    git pull origin $BranchName
    
    if ($LASTEXITCODE -eq 0) {
        Write-ColorOutput "Code pulled successfully" "Green"
        
        if ($ShouldBuild) {
            Write-ColorOutput "Building Docker images..." "Yellow"
            
            # Build images
            docker-compose -f docker-compose.dev.yml build
            
            if ($LASTEXITCODE -eq 0) {
                Write-ColorOutput "Docker images built successfully" "Green"
                return $true
            } else {
                Write-ColorOutput "Failed to build Docker images" "Red"
                return $false
            }
        } else {
            Write-ColorOutput "Code updated. Run with -Build to build images." "Yellow"
            return $true
        }
    } else {
        Write-ColorOutput "Failed to pull code" "Red"
        return $false
    }
}

# Main execution
Write-ColorOutput "Git-Based Build Sync Script for Invo MVP" "Cyan"
Write-ColorOutput "=========================================" "Cyan"

# Check if Git is available
if (-not (Test-GitAvailable)) {
    Write-ColorOutput "Git is not available. Please install Git and try again." "Red"
    exit 1
}

# Check if Docker is running
if (-not (Test-DockerRunning)) {
    Write-ColorOutput "Docker is not running. Please start Docker Desktop and try again." "Red"
    exit 1
}

# Validate parameters
if ($Push -and [string]::IsNullOrEmpty($GitRemote)) {
    Write-ColorOutput "GitRemote is required for push operation" "Red"
    exit 1
}

if ($Pull -and [string]::IsNullOrEmpty($GitRemote)) {
    Write-ColorOutput "GitRemote is required for pull operation" "Red"
    exit 1
}

if (-not $Push -and -not $Pull) {
    Write-ColorOutput "Please specify either -Push or -Pull" "Red"
    exit 1
}

# Execute operation
if ($Push) {
    if (Push-CodeAndBuild -Remote $GitRemote -BranchName $Branch) {
        Write-ColorOutput "`nPush completed successfully!" "Green"
        Write-ColorOutput "Code has been pushed to Git repository" "Green"
        Write-ColorOutput "GitHub Actions will automatically build and push Docker images" "Green"
    } else {
        Write-ColorOutput "Push failed" "Red"
        exit 1
    }
    
} elseif ($Pull) {
    if (Pull-CodeAndBuild -Remote $GitRemote -BranchName $Branch -ShouldBuild $Build) {
        Write-ColorOutput "`nPull completed successfully!" "Green"
        if ($Build) {
            Write-ColorOutput "Docker images have been built locally" "Green"
        }
    } else {
        Write-ColorOutput "Pull failed" "Red"
        exit 1
    }
}

Write-ColorOutput "`nGit sync operation completed!" "Green"
