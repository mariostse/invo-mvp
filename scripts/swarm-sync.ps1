# Docker Swarm Sync Script for Invo MVP
# This script syncs builds using Docker Swarm overlay network

param(
    [string]$SwarmManager = "",
    [string]$StackName = "invo-mvp",
    [switch]$Init = $false,
    [switch]$Deploy = $false,
    [switch]$Update = $false,
    [switch]$Help
)

if ($Help) {
    Write-Host @"
Docker Swarm Sync Script for Invo MVP

USAGE:
    .\scripts\swarm-sync.ps1 [OPTIONS]

OPTIONS:
    -SwarmManager <host>   Swarm manager host (IP or hostname)
    -StackName <name>      Stack name (default: invo-mvp)
    -Init                  Initialize swarm cluster
    -Deploy                Deploy stack to swarm
    -Update                Update existing stack
    -Help                  Show this help message

EXAMPLES:
    # Initialize swarm
    .\scripts\swarm-sync.ps1 -Init -SwarmManager "192.168.1.100"
    
    # Deploy stack
    .\scripts\swarm-sync.ps1 -Deploy -SwarmManager "192.168.1.100"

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

# Function to initialize swarm
function Initialize-Swarm {
    param([string]$Manager)
    
    Write-ColorOutput "Initializing Docker Swarm..." "Yellow"
    
    # Initialize swarm
    docker swarm init --advertise-addr $Manager
    
    if ($LASTEXITCODE -eq 0) {
        Write-ColorOutput "Swarm initialized successfully" "Green"
        
        # Get join token for workers
        $joinToken = docker swarm join-token worker -q
        Write-ColorOutput "`nWorker join token: $joinToken" "Cyan"
        Write-ColorOutput "`nTo join workers, run on target device:" "Cyan"
        Write-ColorOutput "docker swarm join --token $joinToken $Manager`:2377" "White"
        
        return $true
    } else {
        Write-ColorOutput "Failed to initialize swarm" "Red"
        return $false
    }
}

# Function to deploy stack
function Deploy-Stack {
    param([string]$Manager, [string]$Stack)
    
    Write-ColorOutput "Deploying stack to swarm..." "Yellow"
    
    # Create swarm-compose.yml
    $swarmCompose = @"
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
      POSTGRES_DB: invo_db
    volumes:
      - postgres_data:/var/lib/postgresql/data
    networks:
      - invo-network
    deploy:
      replicas: 1
      placement:
        constraints:
          - node.role == manager

  server:
    image: invo-mvp-server:latest
    environment:
      APP_NAME: "Invo Backend"
      APP_ENV: production
      APP_DEBUG: false
      DB_CONNECTION: pgsql
      DB_HOST: postgres
      DB_PORT: 5432
      DB_DATABASE: invo_db
      DB_USERNAME: postgres
      DB_PASSWORD: password
    networks:
      - invo-network
    deploy:
      replicas: 2
      placement:
        constraints:
          - node.role == worker

  client:
    image: invo-mvp-client:latest
    networks:
      - invo-network
    deploy:
      replicas: 2
      placement:
        constraints:
          - node.role == worker

volumes:
  postgres_data:
    driver: local

networks:
  invo-network:
    driver: overlay
    attachable: true
"@
    
    $swarmCompose | Out-File -FilePath "swarm-compose.yml" -Encoding UTF8
    
    # Deploy stack
    docker stack deploy -c swarm-compose.yml $Stack
    
    if ($LASTEXITCODE -eq 0) {
        Write-ColorOutput "Stack deployed successfully" "Green"
        
        # Show stack status
        Write-ColorOutput "`nStack status:" "Cyan"
        docker stack ps $Stack
        
        return $true
    } else {
        Write-ColorOutput "Failed to deploy stack" "Red"
        return $false
    }
}

# Function to update stack
function Update-Stack {
    param([string]$Manager, [string]$Stack)
    
    Write-ColorOutput "Updating stack..." "Yellow"
    
    # Update stack
    docker stack deploy -c swarm-compose.yml $Stack
    
    if ($LASTEXITCODE -eq 0) {
        Write-ColorOutput "Stack updated successfully" "Green"
        return $true
    } else {
        Write-ColorOutput "Failed to update stack" "Red"
        return $false
    }
}

# Main execution
Write-ColorOutput "Docker Swarm Sync Script for Invo MVP" "Cyan"
Write-ColorOutput "=====================================" "Cyan"

# Check if Docker is running
if (-not (Test-DockerRunning)) {
    Write-ColorOutput "Docker is not running. Please start Docker Desktop and try again." "Red"
    exit 1
}

# Validate parameters
if ($Init -and [string]::IsNullOrEmpty($SwarmManager)) {
    Write-ColorOutput "SwarmManager is required for initialization" "Red"
    exit 1
}

if (($Deploy -or $Update) -and [string]::IsNullOrEmpty($SwarmManager)) {
    Write-ColorOutput "SwarmManager is required for deployment" "Red"
    exit 1
}

if (-not $Init -and -not $Deploy -and -not $Update) {
    Write-ColorOutput "Please specify either -Init, -Deploy, or -Update" "Red"
    exit 1
}

# Execute operation
if ($Init) {
    if (Initialize-Swarm -Manager $SwarmManager) {
        Write-ColorOutput "`nSwarm initialization completed!" "Green"
        Write-ColorOutput "You can now deploy the stack with:" "Cyan"
        Write-ColorOutput ".\scripts\swarm-sync.ps1 -Deploy -SwarmManager `"$SwarmManager`"" "White"
    } else {
        Write-ColorOutput "Swarm initialization failed" "Red"
        exit 1
    }
    
} elseif ($Deploy) {
    if (Deploy-Stack -Manager $SwarmManager -Stack $StackName) {
        Write-ColorOutput "`nStack deployment completed!" "Green"
        Write-ColorOutput "Your application is now running on the swarm cluster" "Green"
    } else {
        Write-ColorOutput "Stack deployment failed" "Red"
        exit 1
    }
    
} elseif ($Update) {
    if (Update-Stack -Manager $SwarmManager -Stack $StackName) {
        Write-ColorOutput "`nStack update completed!" "Green"
        Write-ColorOutput "Your application has been updated" "Green"
    } else {
        Write-ColorOutput "Stack update failed" "Red"
        exit 1
    }
}

Write-ColorOutput "`nSwarm sync operation completed!" "Green"
