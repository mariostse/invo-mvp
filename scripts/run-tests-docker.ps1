#!/usr/bin/env pwsh

<#
.SYNOPSIS
    Run the enhanced test suite using Docker with hot reload capabilities

.DESCRIPTION
    This script provides a comprehensive Docker-based testing environment with:
    - Hot reload for continuous testing
    - Multiple test categories (unit, integration, e2e, performance)
    - Coverage reporting
    - Performance monitoring
    - Cross-platform compatibility

.PARAMETER Mode
    Test execution mode: watch, coverage, performance, all, clean

.PARAMETER Category
    Test category: unit, integration, e2e, performance, stress

.PARAMETER Verbose
    Enable verbose output

.PARAMETER Debug
    Enable debug mode with additional logging

.PARAMETER Build
    Force rebuild of Docker images

.EXAMPLE
    .\run-tests-docker.ps1 -Mode watch -Category unit
    .\run-tests-docker.ps1 -Mode coverage -Verbose
    .\run-tests-docker.ps1 -Mode performance -Debug
#>

param(
    [Parameter(Position = 0)]
    [ValidateSet('watch', 'coverage', 'performance', 'all', 'clean')]
    [string]$Mode = 'watch',
    
    [Parameter()]
    [ValidateSet('unit', 'integration', 'e2e', 'performance', 'stress')]
    [string]$Category = 'all',
    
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
function Write-ColorOutput {
    param(
        [string]$Message,
        [string]$Color = 'White'
    )
    Write-Host $Message -ForegroundColor $Color
}

function Write-Success { param([string]$Message) Write-ColorOutput $Message 'Green' }
function Write-Info { param([string]$Message) Write-ColorOutput $Message 'Cyan' }
function Write-Warning { param([string]$Message) Write-ColorOutput $Message 'Yellow' }
function Write-Error { param([string]$Message) Write-ColorOutput $Message 'Red' }

# Configuration
$ProjectRoot = Split-Path -Parent $PSScriptRoot
$DockerComposeFile = Join-Path $ProjectRoot 'docker-compose.test.yml'
$ServerDir = Join-Path $ProjectRoot 'server'

# Check prerequisites
function Test-Prerequisites {
    Write-Info "Checking prerequisites..."
    
    # Check Docker
    try {
        $dockerVersion = docker --version 2>$null
        if ($dockerVersion) {
            Write-Success "✓ Docker found: $dockerVersion"
        } else {
            throw "Docker not found"
        }
    } catch {
        Write-Error "❌ Docker is not installed or not in PATH"
        Write-Info "Please install Docker Desktop and ensure it's running"
        exit 1
    }
    
    # Check Docker Compose
    try {
        $composeVersion = docker-compose --version 2>$null
        if ($composeVersion) {
            Write-Success "✓ Docker Compose found: $composeVersion"
        } else {
            throw "Docker Compose not found"
        }
    } catch {
        Write-Error "❌ Docker Compose is not installed or not in PATH"
        exit 1
    }
    
    # Check if Docker is running
    try {
        docker info >$null 2>&1
        Write-Success "✓ Docker daemon is running"
    } catch {
        Write-Error "❌ Docker daemon is not running"
        Write-Info "Please start Docker Desktop"
        exit 1
    }
    
    Write-Success "✓ All prerequisites met"
}

# Clean up function
function Clear-TestArtifacts {
    Write-Info "Cleaning up test artifacts..."
    
    $artifacts = @(
        'coverage',
        'test-results', 
        'performance-reports',
        'node_modules'
    )
    
    foreach ($artifact in $artifacts) {
        $path = Join-Path $ProjectRoot $artifact
        if (Test-Path $path) {
            Remove-Item -Path $path -Recurse -Force -ErrorAction SilentlyContinue
            Write-Info "✓ Removed $artifact"
        }
    }
    
    # Clean Docker containers and volumes
    try {
        docker-compose -f $DockerComposeFile down -v --remove-orphans 2>$null
        Write-Info "✓ Cleaned Docker containers and volumes"
    } catch {
        Write-Warning "Could not clean Docker containers (they may not exist)"
    }
}

# Build Docker images
function Build-DockerImages {
    Write-Info "Building Docker test images..."
    
    try {
        docker-compose -f $DockerComposeFile build --no-cache
        Write-Success "✓ Docker images built successfully"
    } catch {
        Write-Error "❌ Failed to build Docker images"
        exit 1
    }
}

# Run tests in watch mode
function Start-TestWatch {
    Write-Info "Starting test watch mode with hot reload..."
    
    try {
        docker-compose -f $DockerComposeFile --profile test up test-server
    } catch {
        Write-Error "❌ Failed to start test watch mode"
        exit 1
    }
}

# Run tests with coverage
function Start-TestCoverage {
    Write-Info "Starting test coverage mode..."
    
    try {
        docker-compose -f $DockerComposeFile --profile test up test-runner
    } catch {
        Write-Error "❌ Failed to start test coverage mode"
        exit 1
    }
}

# Run performance tests
function Start-PerformanceTests {
    Write-Info "Starting performance tests..."
    
    try {
        docker-compose -f $DockerComposeFile --profile test up test-performance
    } catch {
        Write-Error "❌ Failed to start performance tests"
        exit 1
    }
}

# Run all test categories
function Start-AllTests {
    Write-Info "Starting comprehensive test suite..."
    
    try {
        docker-compose -f $DockerComposeFile --profile test up
    } catch {
        Write-Error "Failed to start comprehensive test suite"
        exit 1
    }
}

# Show test status
function Show-TestStatus {
    Write-Info "Test containers status:"
    try {
        docker-compose -f $DockerComposeFile --profile test ps
    } catch {
        Write-Warning "Could not get container status"
    }
}

# Show logs
function Show-TestLogs {
    param([string]$Service = 'test-server')
    
    Write-Info "Showing logs for $Service:"
    try {
        docker-compose -f $DockerComposeFile --profile test logs -f $Service
    } catch {
        Write-Error "❌ Failed to show logs for $Service"
    }
}

# Main execution
function Main {
    Write-ColorOutput "Enhanced Test Suite - Docker Edition" 'Magenta'
    Write-ColorOutput "=========================================" 'Magenta'
    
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
            Write-Success "✓ Cleanup completed"
        }
        'watch' {
            if ($Build) { Build-DockerImages }
            Start-TestWatch
        }
        'coverage' {
            if ($Build) { Build-DockerImages }
            Start-TestCoverage
        }
        'performance' {
            if ($Build) { Build-DockerImages }
            Start-PerformanceTests
        }
        'all' {
            if ($Build) { Build-DockerImages }
            Start-AllTests
        }
    }
    
    # Show status if not in watch mode
    if ($Mode -ne 'watch') {
        Show-TestStatus
    }
}

# Handle script execution
try {
    Main
} catch {
    Write-Error "❌ Script execution failed: $($_.Exception.Message)"
    exit 1
} finally {
    # Show helpful commands
    if ($Mode -eq 'watch') {
        Write-Info ""
        Write-Info "Test watch mode is running. Useful commands:"
        Write-Info "  Show logs: .\run-tests-docker.ps1 -Mode watch"
        Write-Info "  Stop tests: docker-compose -f docker-compose.test.yml down"
        Write-Info "  View coverage: Open coverage/lcov-report/index.html"
    }
}
