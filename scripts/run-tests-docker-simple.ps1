#!/usr/bin/env pwsh

param(
    [Parameter(Position = 0)]
    [ValidateSet('watch', 'coverage', 'performance', 'all', 'clean')]
    [string]$Mode = 'watch',
    
    [Parameter()]
    [switch]$Verbose,
    
    [Parameter()]
    [switch]$Debug,
    
    [Parameter()]
    [switch]$Build
)

# Set error action preference
$ErrorActionPreference = 'Stop'

# Color functions for output
function Write-Success { param([string]$Message) Write-Host $Message -ForegroundColor 'Green' }
function Write-Info { param([string]$Message) Write-Host $Message -ForegroundColor 'Cyan' }
function Write-Warning { param([string]$Message) Write-Host $Message -ForegroundColor 'Yellow' }
function Write-Error { param([string]$Message) Write-Host $Message -ForegroundColor 'Red' }

# Configuration
$ProjectRoot = Split-Path -Parent $PSScriptRoot
$DockerComposeFile = Join-Path $ProjectRoot 'docker-compose.test.yml'

# Check prerequisites
function Test-Prerequisites {
    Write-Info "Checking prerequisites..."
    
    # Check Docker
    try {
        $dockerVersion = docker --version 2>$null
        if ($dockerVersion) {
            Write-Success "Docker found: $dockerVersion"
        } else {
            throw "Docker not found"
        }
    } catch {
        Write-Error "Docker is not installed or not in PATH"
        Write-Info "Please install Docker Desktop and ensure it's running"
        exit 1
    }
    
    # Check Docker Compose
    try {
        $composeVersion = docker-compose --version 2>$null
        if ($composeVersion) {
            Write-Success "Docker Compose found: $composeVersion"
        } else {
            throw "Docker Compose not found"
        }
    } catch {
        Write-Error "Docker Compose is not installed or not in PATH"
        exit 1
    }
    
    # Check if Docker is running
    try {
        docker info >$null 2>&1
        Write-Success "Docker daemon is running"
    } catch {
        Write-Error "Docker daemon is not running"
        Write-Info "Please start Docker Desktop"
        exit 1
    }
    
    Write-Success "All prerequisites met"
}

# Clean up function
function Clear-TestArtifacts {
    Write-Info "Cleaning up test artifacts..."
    
    $artifacts = @(
        'coverage',
        'test-results', 
        'performance-reports'
    )
    
    foreach ($artifact in $artifacts) {
        $path = Join-Path $ProjectRoot $artifact
        if (Test-Path $path) {
            Remove-Item -Path $path -Recurse -Force -ErrorAction SilentlyContinue
            Write-Info "Removed $artifact"
        }
    }
    
    # Clean Docker containers and volumes
    try {
        docker-compose -f $DockerComposeFile down -v --remove-orphans 2>$null
        Write-Info "Cleaned Docker containers and volumes"
    } catch {
        Write-Warning "Could not clean Docker containers (they may not exist)"
    }
}

# Build Docker images
function Build-DockerImages {
    Write-Info "Building Docker test images..."
    
    try {
        docker-compose -f $DockerComposeFile build --no-cache
        Write-Success "Docker images built successfully"
    } catch {
        Write-Error "Failed to build Docker images"
        exit 1
    }
}

# Main execution
function Main {
    Write-Host "Enhanced Test Suite - Docker Edition" -ForegroundColor 'Magenta'
    Write-Host "=========================================" -ForegroundColor 'Magenta'
    
    # Set environment variables
    if ($Verbose) { $env:TEST_VERBOSE = 'true' }
    if ($Debug) { $env:TEST_DEBUG = 'true' }
    
    # Check prerequisites
    Test-Prerequisites
    
    # Change to project root
    Set-Location $ProjectRoot
    
    # Handle different modes
    switch ($Mode) {
        'clean' {
            Clear-TestArtifacts
            Write-Success "Cleanup completed"
        }
        'watch' {
            if ($Build) { Build-DockerImages }
            Write-Info "Starting test watch mode with hot reload..."
            docker-compose -f $DockerComposeFile --profile test up test-server
        }
        'coverage' {
            if ($Build) { Build-DockerImages }
            Write-Info "Starting test coverage mode..."
            docker-compose -f $DockerComposeFile --profile test up test-runner
        }
        'performance' {
            if ($Build) { Build-DockerImages }
            Write-Info "Starting performance tests..."
            docker-compose -f $DockerComposeFile --profile test up test-performance
        }
        'all' {
            if ($Build) { Build-DockerImages }
            Write-Info "Starting comprehensive test suite..."
            docker-compose -f $DockerComposeFile --profile test up
        }
    }
}

# Execute main function
try {
    Main
} catch {
    Write-Error "Script execution failed: $($_.Exception.Message)"
    exit 1
}
