# Remote Build Sync Script for Invo MVP
# This script builds images on a remote Docker host

param(
    [string]$RemoteHost = "",
    [string]$RemoteUser = "",
    [string]$BuildContext = ".",
    [switch]$Setup = $false,
    [switch]$Build = $false,
    [switch]$Help
)

if ($Help) {
    Write-Host @"
Remote Build Sync Script for Invo MVP

USAGE:
    .\scripts\remote-build-sync.ps1 [OPTIONS]

OPTIONS:
    -RemoteHost <host>     Remote Docker host (IP or hostname)
    -RemoteUser <user>     SSH username for remote host
    -BuildContext <path>   Local build context path (default: current directory)
    -Setup                 Setup remote build environment
    -Build                 Build images on remote host
    -Help                  Show this help message

EXAMPLES:
    # Setup remote build environment
    .\scripts\remote-build-sync.ps1 -Setup -RemoteHost "192.168.1.100" -RemoteUser "docker"
    
    # Build on remote host
    .\scripts\remote-build-sync.ps1 -Build -RemoteHost "192.168.1.100" -RemoteUser "docker"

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

# Function to setup remote build environment
function Setup-RemoteBuild {
    param([string]$Host, [string]$User)
    
    Write-ColorOutput "Setting up remote build environment..." "Yellow"
    
    # Create SSH key if it doesn't exist
    $sshKeyPath = "$env:USERPROFILE\.ssh\id_rsa"
    if (-not (Test-Path $sshKeyPath)) {
        Write-ColorOutput "Creating SSH key..." "Yellow"
        ssh-keygen -t rsa -b 4096 -f $sshKeyPath -N '""'
    }
    
    # Copy SSH key to remote host
    Write-ColorOutput "Copying SSH key to remote host..." "Yellow"
    $copyCommand = "type `"$sshKeyPath.pub`" | ssh $User@$Host `"mkdir -p ~/.ssh && cat >> ~/.ssh/authorized_keys`""
    Invoke-Expression $copyCommand
    
    # Test SSH connection
    Write-ColorOutput "Testing SSH connection..." "Yellow"
    $testCommand = "ssh -o ConnectTimeout=10 $User@$Host `"echo 'SSH connection successful'`""
    Invoke-Expression $testCommand
    
    if ($LASTEXITCODE -eq 0) {
        Write-ColorOutput "SSH connection successful" "Green"
    } else {
        Write-ColorOutput "SSH connection failed" "Red"
        return $false
    }
    
    # Setup Docker context
    Write-ColorOutput "Setting up Docker context..." "Yellow"
    $contextName = "remote-$Host"
    
    # Remove existing context if it exists
    docker context rm $contextName 2>$null
    
    # Create new context
    docker context create $contextName --docker "host=ssh://$User@$Host"
    
    if ($LASTEXITCODE -eq 0) {
        Write-ColorOutput "Docker context created: $contextName" "Green"
        return $true
    } else {
        Write-ColorOutput "Failed to create Docker context" "Red"
        return $false
    }
}

# Function to build on remote host
function Build-Remote {
    param([string]$Host, [string]$User, [string]$Context)
    
    $contextName = "remote-$Host"
    
    Write-ColorOutput "Building images on remote host..." "Yellow"
    
    # Switch to remote context
    docker context use $contextName
    
    if ($LASTEXITCODE -ne 0) {
        Write-ColorOutput "Failed to switch to remote context" "Red"
        return $false
    }
    
    # Copy build context to remote host
    Write-ColorOutput "Copying build context to remote host..." "Yellow"
    $tempDir = "/tmp/invo-mvp-build-$(Get-Date -Format 'yyyyMMdd-HHmmss')"
    
    # Create temporary directory on remote host
    ssh $User@$Host "mkdir -p $tempDir"
    
    # Copy files using rsync (if available) or scp
    if (Get-Command rsync -ErrorAction SilentlyContinue) {
        rsync -avz --exclude='node_modules' --exclude='vendor' --exclude='.git' "$Context/" "$User@${Host}:$tempDir/"
    } else {
        # Fallback to scp
        scp -r "$Context" "$User@${Host}:$tempDir/"
    }
    
    # Build images on remote host
    Write-ColorOutput "Building client image..." "Yellow"
    docker build -t invo-mvp-client:latest -f client/Dockerfile.dev client/
    
    Write-ColorOutput "Building server image..." "Yellow"
    docker build -t invo-mvp-server:latest -f php-backend/Dockerfile.dev php-backend/
    
    # Pull postgres image
    Write-ColorOutput "Pulling postgres image..." "Yellow"
    docker pull postgres:15-alpine
    
    # Switch back to local context
    docker context use default
    
    Write-ColorOutput "Remote build completed!" "Green"
    return $true
}

# Main execution
Write-ColorOutput "Remote Build Sync Script for Invo MVP" "Cyan"
Write-ColorOutput "======================================" "Cyan"

# Check if Docker is running
if (-not (Test-DockerRunning)) {
    Write-ColorOutput "Docker is not running. Please start Docker Desktop and try again." "Red"
    exit 1
}

# Validate parameters
if ($Setup -and ([string]::IsNullOrEmpty($RemoteHost) -or [string]::IsNullOrEmpty($RemoteUser))) {
    Write-ColorOutput "RemoteHost and RemoteUser are required for setup" "Red"
    exit 1
}

if ($Build -and ([string]::IsNullOrEmpty($RemoteHost) -or [string]::IsNullOrEmpty($RemoteUser))) {
    Write-ColorOutput "RemoteHost and RemoteUser are required for build" "Red"
    exit 1
}

if (-not $Setup -and -not $Build) {
    Write-ColorOutput "Please specify either -Setup or -Build" "Red"
    exit 1
}

# Execute operation
if ($Setup) {
    if (Setup-RemoteBuild -Host $RemoteHost -User $RemoteUser) {
        Write-ColorOutput "`nSetup completed successfully!" "Green"
        Write-ColorOutput "You can now build images with:" "Cyan"
        Write-ColorOutput ".\scripts\remote-build-sync.ps1 -Build -RemoteHost `"$RemoteHost`" -RemoteUser `"$RemoteUser`"" "White"
    } else {
        Write-ColorOutput "Setup failed" "Red"
        exit 1
    }
    
} elseif ($Build) {
    if (Build-Remote -Host $RemoteHost -User $RemoteUser -Context $BuildContext) {
        Write-ColorOutput "`nBuild completed successfully!" "Green"
        Write-ColorOutput "Images are now available on the remote host" "Green"
    } else {
        Write-ColorOutput "Build failed" "Red"
        exit 1
    }
}

Write-ColorOutput "`nRemote sync operation completed!" "Green"
