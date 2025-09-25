# Docker Image Export Script for Invo MVP
# This script exports all Docker images and volumes for transfer to another device

param(
    [string]$OutputPath = ".\docker-transfer",
    [switch]$IncludeVolumes = $false,
    [switch]$Compress = $true,
    [switch]$Help
)

if ($Help) {
    Write-Host @"
Docker Image Export Script for Invo MVP

USAGE:
    .\scripts\export-docker-images.ps1 [OPTIONS]

OPTIONS:
    -OutputPath <path>     Directory to save exported files (default: .\docker-transfer)
    -IncludeVolumes        Also export volume data (database, vendor, etc.)
    -Compress              Compress the export files (default: true)
    -Help                  Show this help message

EXAMPLES:
    .\scripts\export-docker-images.ps1
    .\scripts\export-docker-images.ps1 -OutputPath "C:\temp\docker-export"
    .\scripts\export-docker-images.ps1 -IncludeVolumes -Compress:`$false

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

# Function to get image size
function Get-ImageSize {
    param([string]$ImageName)
    try {
        $size = docker images --format "table {{.Size}}" $ImageName | Select-Object -Skip 1
        return $size
    }
    catch {
        return "Unknown"
    }
}

# Function to export volume data
function Export-VolumeData {
    param(
        [string]$VolumeName,
        [string]$OutputFile
    )
    
    Write-ColorOutput "Exporting volume: $VolumeName" "Yellow"
    
    try {
        # Create a temporary container to export volume data
        $containerName = "temp-export-$([System.Guid]::NewGuid().ToString().Substring(0,8))"
        
        docker run --rm -v "${VolumeName}:/data" -v "${PWD}:/backup" alpine sh -c "
            if [ -d /data ]; then
                tar czf /backup/$OutputFile -C /data .
                echo 'Volume exported successfully'
            else
                echo 'Volume is empty or does not exist'
                touch /backup/$OutputFile
            fi
        " 2>&1 | Out-Null
        
        if (Test-Path $OutputFile) {
            $size = (Get-Item $OutputFile).Length
            Write-ColorOutput "  Volume exported: $([math]::Round($size/1MB, 2)) MB" "Green"
        } else {
            Write-ColorOutput "  Failed to export volume" "Red"
        }
    }
    catch {
        Write-ColorOutput "  Error exporting volume: $($_.Exception.Message)" "Red"
    }
}

# Main execution
Write-ColorOutput "Docker Image Export Script for Invo MVP" "Cyan"
Write-ColorOutput "=============================================" "Cyan"

# Check if Docker is running
if (-not (Test-DockerRunning)) {
    Write-ColorOutput "Docker is not running. Please start Docker Desktop and try again." "Red"
    exit 1
}

# Create output directory
if (-not (Test-Path $OutputPath)) {
    New-Item -ItemType Directory -Path $OutputPath -Force | Out-Null
    Write-ColorOutput "Created output directory: $OutputPath" "Green"
}

# Change to output directory
Push-Location $OutputPath

try {
    # Define images to export
    $images = @(
        @{Name="invo-mvp_client-dev"; Description="React Frontend"},
        @{Name="invo-mvp_server-dev"; Description="PHP/Laravel Backend"},
        @{Name="postgres:15-alpine"; Description="PostgreSQL Database"}
    )
    
    Write-ColorOutput "`nExporting Docker Images..." "Yellow"
    Write-ColorOutput "================================" "Yellow"
    
    $exportedImages = @()
    $totalSize = 0
    
    foreach ($image in $images) {
        Write-ColorOutput "`nChecking image: $($image.Name)" "White"
        
        # Check if image exists
        $imageExists = docker images --format "{{.Repository}}:{{.Tag}}" | Where-Object { $_ -eq $image.Name }
        
        if ($imageExists) {
            $size = Get-ImageSize $image.Name
            Write-ColorOutput "  Size: $size" "Gray"
            Write-ColorOutput "  Description: $($image.Description)" "Gray"
            
            # Export image
            $exportFile = "$($image.Name -replace '[:/]', '-').tar"
            Write-ColorOutput "  Exporting to: $exportFile" "Yellow"
            
            try {
                docker save -o $exportFile $image.Name
                
                if (Test-Path $exportFile) {
                    $fileSize = (Get-Item $exportFile).Length
                    $totalSize += $fileSize
                    $exportedImages += @{
                        Name = $image.Name
                        File = $exportFile
                        Size = $fileSize
                        Description = $image.Description
                    }
                    Write-ColorOutput "  Exported successfully: $([math]::Round($fileSize/1MB, 2)) MB" "Green"
                } else {
                    Write-ColorOutput "  Export failed - file not created" "Red"
                }
            }
            catch {
                Write-ColorOutput "  Export failed: $($_.Exception.Message)" "Red"
            }
        } else {
            Write-ColorOutput "  Image not found: $($image.Name)" "Yellow"
            Write-ColorOutput "  Run 'docker-compose -f docker-compose.dev.yml build' to build images first" "Cyan"
        }
    }
    
    # Export volumes if requested
    if ($IncludeVolumes) {
        Write-ColorOutput "`nExporting Volume Data..." "Yellow"
        Write-ColorOutput "============================" "Yellow"
        
        $volumes = @(
            @{Name="invo-mvp_postgres_data"; Description="PostgreSQL Database Data"},
            @{Name="invo-mvp_php_vendor"; Description="PHP Composer Dependencies"},
            @{Name="invo-mvp_php_storage"; Description="Laravel Storage"},
            @{Name="invo-mvp_client_node_modules"; Description="Node.js Dependencies"}
        )
        
        foreach ($volume in $volumes) {
            $volumeFile = "volume-$($volume.Name -replace 'invo-mvp_', '').tar.gz"
            Export-VolumeData -VolumeName $volume.Name -OutputFile $volumeFile
        }
    }
    
    # Create import script
    Write-ColorOutput "`nCreating Import Script..." "Yellow"
    Write-ColorOutput "=============================" "Yellow"
    
    $importScript = @"
# Docker Image Import Script for Invo MVP
# Generated on $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")

Write-Host "Importing Docker Images for Invo MVP" -ForegroundColor Cyan
Write-Host "=======================================" -ForegroundColor Cyan

# Check if Docker is running
try {
    docker info | Out-Null
    Write-Host "Docker is running" -ForegroundColor Green
} catch {
    Write-Host "Docker is not running. Please start Docker Desktop first." -ForegroundColor Red
    exit 1
}

# Import images
"@

    foreach ($img in $exportedImages) {
        $importScript += @"

Write-Host "Importing $($img.Name)..." -ForegroundColor Yellow
docker load -i "$($img.File)"
if (`$LASTEXITCODE -eq 0) {
    Write-Host "Successfully imported $($img.Name)" -ForegroundColor Green
} else {
    Write-Host "Failed to import $($img.Name)" -ForegroundColor Red
}
"@
    }

    $importScript += @"

Write-Host "`nImport completed!" -ForegroundColor Green
Write-Host "`nNext steps:" -ForegroundColor Cyan
Write-Host "1. Copy the project source code to this device" -ForegroundColor White
Write-Host "2. Run: docker-compose -f docker-compose.dev.yml up -d" -ForegroundColor White
Write-Host "3. Access the application at http://localhost:3000" -ForegroundColor White

Write-Host "`nImported Images:" -ForegroundColor Cyan
"@

    foreach ($img in $exportedImages) {
        $importScript += @"
Write-Host "  - $($img.Name) - $($img.Description)" -ForegroundColor White
"@
    }

    $importScript | Out-File -FilePath "import-docker-images.ps1" -Encoding UTF8
    Write-ColorOutput "Created import script: import-docker-images.ps1" "Green"
    
    # Create README
    $readme = @"
# Docker Transfer Package for Invo MVP

Generated on: $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")

## Contents

### Docker Images
"@

    foreach ($img in $exportedImages) {
        $readme += @"

- **$($img.Name)** (`$([math]::Round($img.Size/1MB, 2)) MB)
  - File: `$($img.File)
  - Description: $($img.Description)
"@
    }

    if ($IncludeVolumes) {
        $readme += @"

### Volume Data
- postgres-data.tar.gz - PostgreSQL database data
- php-vendor.tar.gz - PHP Composer dependencies  
- php-storage.tar.gz - Laravel storage files
- client-node_modules.tar.gz - Node.js dependencies
"@
    }

    $readme += @"

## How to Use

### On Target Device:

1. **Copy this entire folder** to the target device
2. **Run the import script:**
   ```powershell
   .\import-docker-images.ps1
   ```

3. **Copy the project source code** to the target device
4. **Start the application:**
   ```powershell
   docker-compose -f docker-compose.dev.yml up -d
   ```

5. **Access the application:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000

## Requirements

- Docker Desktop installed and running
- Docker Compose available
- At least 4GB RAM available for Docker
- Project source code (not included in this package)

## Troubleshooting

- If import fails, ensure Docker Desktop is running
- Check available disk space (images require ~2-3GB)
- Verify Docker and Docker Compose versions are compatible

## Support

For issues, check:
- Docker Desktop logs
- Container logs: `docker-compose logs`
- Project documentation in the source code
"@

    $readme | Out-File -FilePath "README.md" -Encoding UTF8
    Write-ColorOutput "Created README: README.md" "Green"
    
    # Compress if requested
    if ($Compress) {
        Write-ColorOutput "`nCompressing Export Package..." "Yellow"
        Write-ColorOutput "=================================" "Yellow"
        
        $zipFile = "invo-mvp-docker-export-$(Get-Date -Format 'yyyyMMdd-HHmmss').zip"
        
        try {
            Compress-Archive -Path "*.tar", "*.tar.gz", "*.ps1", "*.md" -DestinationPath $zipFile -Force
            $zipSize = (Get-Item $zipFile).Length
            Write-ColorOutput "Created compressed package: $zipFile" "Green"
            Write-ColorOutput "Compressed size: $([math]::Round($zipSize/1MB, 2)) MB" "Green"
            Write-ColorOutput "Compression ratio: $([math]::Round((1 - $zipSize/$totalSize) * 100, 1))%" "Green"
        }
        catch {
            Write-ColorOutput "Compression failed: $($_.Exception.Message)" "Red"
        }
    }
    
    # Summary
    Write-ColorOutput "`nExport Summary" "Cyan"
    Write-ColorOutput "=================" "Cyan"
    Write-ColorOutput "Successfully exported $($exportedImages.Count) images" "Green"
    Write-ColorOutput "Total size: $([math]::Round($totalSize/1MB, 2)) MB" "Green"
    
    if ($IncludeVolumes) {
        Write-ColorOutput "Volume data included" "Green"
    }
    
    Write-ColorOutput "`nFiles created in: $OutputPath" "Yellow"
    Get-ChildItem -Path "." | ForEach-Object {
        $size = if ($_.PSIsContainer) { "DIR" } else { "$([math]::Round($_.Length/1MB, 2)) MB" }
        Write-ColorOutput "  - $($_.Name) ($size)" "White"
    }
    
    Write-ColorOutput "`nNext Steps:" "Cyan"
    Write-ColorOutput "1. Copy the '$OutputPath' folder to your target device" "White"
    Write-ColorOutput "2. Run 'import-docker-images.ps1' on the target device" "White"
    Write-ColorOutput "3. Copy your project source code to the target device" "White"
    Write-ColorOutput "4. Start the application with docker-compose" "White"
    
}
finally {
    Pop-Location
}

Write-ColorOutput "`nExport completed successfully!" "Green"