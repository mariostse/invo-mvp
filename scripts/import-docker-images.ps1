# Docker Image Import Script for Invo MVP
# This script imports Docker images and optionally restores volume data

param(
    [string]$ImportPath = ".",
    [switch]$RestoreVolumes = $false,
    [switch]$StartServices = $false,
    [switch]$Help
)

if ($Help) {
    Write-Host @"
Docker Image Import Script for Invo MVP

USAGE:
    .\scripts\import-docker-images.ps1 [OPTIONS]

OPTIONS:
    -ImportPath <path>     Directory containing exported Docker files (default: current directory)
    -RestoreVolumes        Restore volume data from exported files
    -StartServices         Start the services after import using docker-compose
    -Help                  Show this help message

EXAMPLES:
    .\scripts\import-docker-images.ps1
    .\scripts\import-docker-images.ps1 -ImportPath "C:\temp\docker-export"
    .\scripts\import-docker-images.ps1 -RestoreVolumes -StartServices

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

# Function to get file size
function Get-FileSize {
    param([string]$FilePath)
    if (Test-Path $FilePath) {
        $size = (Get-Item $FilePath).Length
        return "$([math]::Round($size/1MB, 2)) MB"
    }
    return "File not found"
}

# Function to restore volume data
function Restore-VolumeData {
    param(
        [string]$VolumeName,
        [string]$BackupFile
    )
    
    if (-not (Test-Path $BackupFile)) {
        Write-ColorOutput "  Backup file not found: $BackupFile" "Yellow"
        return
    }
    
    Write-ColorOutput "  Restoring volume: $VolumeName" "Yellow"
    
    try {
        # Create volume if it doesn't exist
        docker volume create $VolumeName | Out-Null
        
        # Create a temporary container to restore volume data
        $containerName = "temp-restore-$([System.Guid]::NewGuid().ToString().Substring(0,8))"
        
        docker run --rm -v "${VolumeName}:/data" -v "${PWD}:/backup" alpine sh -c "
            if [ -f /backup/$BackupFile ]; then
                tar xzf /backup/$BackupFile -C /data
                echo 'Volume restored successfully'
            else
                echo 'Backup file not found'
            fi
        " 2>&1 | Out-Null
        
        Write-ColorOutput "  Volume restored: $VolumeName" "Green"
    }
    catch {
        Write-ColorOutput "  Error restoring volume: $($_.Exception.Message)" "Red"
    }
}

# Function to check if docker-compose is available
function Test-DockerCompose {
    try {
        docker-compose --version | Out-Null
        return $true
    }
    catch {
        try {
            docker compose version | Out-Null
            return $true
        }
        catch {
            return $false
        }
    }
}

# Function to start services
function Start-InvoServices {
    Write-ColorOutput "`nStarting Invo MVP Services..." "Yellow"
    Write-ColorOutput "=================================" "Yellow"
    
    if (-not (Test-DockerCompose)) {
        Write-ColorOutput "Docker Compose not available. Please install Docker Compose." "Red"
        return $false
    }
    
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
Write-ColorOutput "Docker Image Import Script for Invo MVP" "Cyan"
Write-ColorOutput "===========================================" "Cyan"

# Check if Docker is running
if (-not (Test-DockerRunning)) {
    Write-ColorOutput "Docker is not running. Please start Docker Desktop and try again." "Red"
    exit 1
}

Write-ColorOutput "Docker is running" "Green"

# Check import path
if (-not (Test-Path $ImportPath)) {
    Write-ColorOutput "Import path not found: $ImportPath" "Red"
    exit 1
}

# Change to import directory
Push-Location $ImportPath

try {
    # Find Docker image files
    $imageFiles = Get-ChildItem -Path "." -Filter "*.tar" | Where-Object { $_.Name -notlike "volume-*" }
    
    if ($imageFiles.Count -eq 0) {
        Write-ColorOutput "No Docker image files (*.tar) found in $ImportPath" "Red"
        Write-ColorOutput "Make sure you're in the directory containing the exported Docker images." "Cyan"
        exit 1
    }
    
    Write-ColorOutput "`nFound $($imageFiles.Count) Docker image files:" "Yellow"
    foreach ($file in $imageFiles) {
        $size = Get-FileSize $file.FullName
        Write-ColorOutput "  - $($file.Name) ($size)" "White"
    }
    
    # Import images
    Write-ColorOutput "`nImporting Docker Images..." "Yellow"
    Write-ColorOutput "=============================" "Yellow"
    
    $importedCount = 0
    $failedCount = 0
    
    foreach ($file in $imageFiles) {
        Write-ColorOutput "`nImporting: $($file.Name)" "White"
        $size = Get-FileSize $file.FullName
        Write-ColorOutput "  Size: $size" "Gray"
        
        try {
            docker load -i $file.FullName
            
            if ($LASTEXITCODE -eq 0) {
                Write-ColorOutput "  Successfully imported" "Green"
                $importedCount++
            } else {
                Write-ColorOutput "  Import failed" "Red"
                $failedCount++
            }
        }
        catch {
            Write-ColorOutput "  Import error: $($_.Exception.Message)" "Red"
            $failedCount++
        }
    }
    
    # Restore volumes if requested
    if ($RestoreVolumes) {
        Write-ColorOutput "`nRestoring Volume Data..." "Yellow"
        Write-ColorOutput "===========================" "Yellow"
        
        $volumeFiles = Get-ChildItem -Path "." -Filter "volume-*.tar.gz"
        
        if ($volumeFiles.Count -eq 0) {
            Write-ColorOutput "No volume backup files found" "Yellow"
        } else {
            foreach ($file in $volumeFiles) {
                # Extract volume name from filename
                $volumeName = $file.Name -replace "volume-", "" -replace "\.tar\.gz", ""
                $fullVolumeName = "invo-mvp_$volumeName"
                
                Restore-VolumeData -VolumeName $fullVolumeName -BackupFile $file.Name
            }
        }
    }
    
    # Summary
    Write-ColorOutput "`nImport Summary" "Cyan"
    Write-ColorOutput "=================" "Cyan"
    Write-ColorOutput "Successfully imported: $importedCount images" "Green"
    
    if ($failedCount -gt 0) {
        Write-ColorOutput "Failed imports: $failedCount" "Red"
    }
    
    if ($RestoreVolumes) {
        Write-ColorOutput "Volume restoration: $(if ($RestoreVolumes) { 'Completed' } else { 'Skipped' })" "Green"
    }
    
    # Show imported images
    Write-ColorOutput "`nImported Images:" "Cyan"
    docker images --format "table {{.Repository}}:{{.Tag}}\t{{.Size}}\t{{.CreatedAt}}" | Select-String "invo-mvp|postgres" | ForEach-Object {
        Write-ColorOutput "  $($_)" "White"
    }
    
    # Start services if requested
    if ($StartServices) {
        Pop-Location  # Return to original directory for docker-compose
        Start-InvoServices
    } else {
        Write-ColorOutput "`nNext Steps:" "Cyan"
        Write-ColorOutput "1. Copy your project source code to this device" "White"
        Write-ColorOutput "2. Navigate to the project directory" "White"
        Write-ColorOutput "3. Run: docker-compose -f docker-compose.dev.yml up -d" "White"
        Write-ColorOutput "4. Access the application at http://localhost:3000" "White"
        
        Write-ColorOutput "`nTip: Use -StartServices flag to automatically start the services" "Yellow"
    }
    
}
finally {
    Pop-Location
}

Write-ColorOutput "`nImport process completed!" "Green"