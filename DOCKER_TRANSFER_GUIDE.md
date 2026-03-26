# Docker Transfer Guide for Invo MVP

> Reference note: this document is retained for future Docker image transfer/reference workflows. Prefer the main project README and deployment guides for the current day-to-day setup.

This guide explains how to transfer your Docker build environment from one device to another, preserving all built images, dependencies, and optionally volume data.

## 🚀 Quick Start

### Method 1: Automated Scripts (Recommended)

#### On Source Device (Export):
```powershell
# Export all Docker images and volumes
.\scripts\export-docker-images.ps1 -IncludeVolumes -Compress

# Or export just images (faster, smaller)
.\scripts\export-docker-images.ps1
```

#### On Target Device (Import):
```powershell
# Import images and start services
.\scripts\import-docker-images.ps1 -StartServices

# Or import and restore volumes
.\scripts\import-docker-images.ps1 -RestoreVolumes -StartServices
```

## 📋 Prerequisites

### Source Device:
- Docker Desktop running
- Built Docker images (run `docker-compose -f docker-compose.dev.yml build` first)
- PowerShell 5.1+ or PowerShell Core 6+

### Target Device:
- Docker Desktop installed and running
- Docker Compose available
- PowerShell 5.1+ or PowerShell Core 6+
- At least 4GB RAM available for Docker
- Sufficient disk space (2-3GB for images)

## 🔧 Detailed Instructions

### Step 1: Prepare Source Device

1. **Build your images** (if not already built):
   ```powershell
   docker-compose -f docker-compose.dev.yml build
   ```

2. **Verify images exist**:
   ```powershell
   docker images | findstr invo-mvp
   ```

3. **Run export script**:
   ```powershell
   # Basic export (images only)
   .\scripts\export-docker-images.ps1
   
   # Full export (images + volumes)
   .\scripts\export-docker-images.ps1 -IncludeVolumes
   
   # Custom output location
   .\scripts\export-docker-images.ps1 -OutputPath "C:\temp\docker-export"
   ```

### Step 2: Transfer Files

The export script creates a folder with:
- `*.tar` files (Docker images)
- `volume-*.tar.gz` files (if -IncludeVolumes was used)
- `import-docker-images.ps1` (import script)
- `README.md` (instructions)

**Transfer methods:**
- **USB Drive**: Copy the entire export folder
- **Network Share**: Copy to shared network location
- **Cloud Storage**: Upload to OneDrive, Google Drive, etc.
- **Compressed Archive**: The script can create a .zip file

### Step 3: Setup Target Device

1. **Install Docker Desktop** (if not already installed)
2. **Start Docker Desktop** and wait for it to be ready
3. **Copy the export folder** to the target device
4. **Copy your project source code** to the target device

### Step 4: Import and Start

1. **Navigate to the export folder**:
   ```powershell
   cd "path\to\export\folder"
   ```

2. **Run import script**:
   ```powershell
   # Basic import
   .\scripts\import-docker-images.ps1
   
   # Import and start services
   .\scripts\import-docker-images.ps1 -StartServices
   
   # Import with volume restoration
   .\scripts\import-docker-images.ps1 -RestoreVolumes -StartServices
   ```

3. **Verify services are running**:
   ```powershell
   docker-compose -f docker-compose.dev.yml ps
   ```

4. **Access the application**:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000

## 📊 What Gets Transferred

### Docker Images:
- `invo-mvp_client-dev` - React frontend application
- `invo-mvp_server-dev` - PHP/Laravel backend API
- `postgres:15-alpine` - PostgreSQL database

### Volume Data (Optional):
- `postgres_data` - Database data and schema
- `php_vendor` - PHP Composer dependencies
- `php_storage` - Laravel storage files
- `client_node_modules` - Node.js dependencies

### Typical Sizes:
- **Images only**: ~1.5-2GB
- **Images + volumes**: ~2-3GB
- **Compressed**: ~800MB-1.5GB

## 🛠️ Advanced Options

### Export Script Options:
```powershell
# Show help
.\scripts\export-docker-images.ps1 -Help

# Custom output path
.\scripts\export-docker-images.ps1 -OutputPath "D:\backups\docker"

# Include volume data
.\scripts\export-docker-images.ps1 -IncludeVolumes

# Disable compression
.\scripts\export-docker-images.ps1 -Compress:$false
```

### Import Script Options:
```powershell
# Show help
.\scripts\import-docker-images.ps1 -Help

# Custom import path
.\scripts\import-docker-images.ps1 -ImportPath "D:\backups\docker"

# Restore volume data
.\scripts\import-docker-images.ps1 -RestoreVolumes

# Start services after import
.\scripts\import-docker-images.ps1 -StartServices
```

## 🔍 Troubleshooting

### Common Issues:

#### 1. Docker Not Running
```
❌ Docker is not running. Please start Docker Desktop and try again.
```
**Solution**: Start Docker Desktop and wait for it to be ready.

#### 2. Images Not Found
```
⚠️ Image not found: invo-mvp_client-dev
💡 Run 'docker-compose -f docker-compose.dev.yml build' to build images first
```
**Solution**: Build the images first using docker-compose.

#### 3. Import Fails
```
❌ Import failed
```
**Solutions**:
- Check available disk space
- Verify Docker Desktop is running
- Try importing images individually
- Check Docker logs: `docker system events`

#### 4. Services Won't Start
```
❌ Failed to start services
```
**Solutions**:
- Check port conflicts (3000, 8000, 5432)
- Verify docker-compose.dev.yml exists
- Check container logs: `docker-compose logs`

#### 5. Permission Issues
```
❌ Permission denied
```
**Solutions**:
- Run PowerShell as Administrator
- Check Docker Desktop settings
- Verify file permissions

### Debug Commands:

```powershell
# Check Docker status
docker info

# List all images
docker images

# Check running containers
docker ps

# View container logs
docker-compose -f docker-compose.dev.yml logs

# Check disk space
Get-WmiObject -Class Win32_LogicalDisk | Select-Object DeviceID, @{Name="Size(GB)";Expression={[math]::Round($_.Size/1GB,2)}}, @{Name="FreeSpace(GB)";Expression={[math]::Round($_.FreeSpace/1GB,2)}}

# Check port usage
netstat -ano | findstr :3000
netstat -ano | findstr :8000
netstat -ano | findstr :5432
```

## 🔄 Alternative Methods

### Method 2: Manual Docker Commands

#### Export:
```powershell
# Export individual images
docker save -o client-image.tar invo-mvp_client-dev
docker save -o server-image.tar invo-mvp_server-dev
docker save -o postgres-image.tar postgres:15-alpine

# Export volumes
docker run --rm -v invo-mvp_postgres_data:/data -v ${PWD}:/backup alpine tar czf /backup/postgres-data.tar.gz -C /data .
```

#### Import:
```powershell
# Import images
docker load -i client-image.tar
docker load -i server-image.tar
docker load -i postgres-image.tar

# Restore volumes
docker volume create invo-mvp_postgres_data
docker run --rm -v invo-mvp_postgres_data:/data -v ${PWD}:/backup alpine tar xzf /backup/postgres-data.tar.gz -C /data
```

### Method 3: Docker Registry

#### Push to Registry:
```powershell
# Tag images
docker tag invo-mvp_client-dev your-registry/invo-mvp-client:latest
docker tag invo-mvp_server-dev your-registry/invo-mvp-server:latest

# Push to registry
docker push your-registry/invo-mvp-client:latest
docker push your-registry/invo-mvp-server:latest
```

#### Pull from Registry:
```powershell
# Pull images
docker pull your-registry/invo-mvp-client:latest
docker pull your-registry/invo-mvp-server:latest

# Update docker-compose.dev.yml to use registry images
```

## 📈 Performance Tips

### For Faster Transfers:
1. **Use compression** (enabled by default)
2. **Exclude volumes** if database can be recreated
3. **Use SSD storage** for better I/O performance
4. **Close unnecessary applications** to free up resources

### For Smaller Packages:
1. **Don't include volumes** unless necessary
2. **Use multi-stage builds** in Dockerfiles
3. **Clean up unused images** before export
4. **Use .dockerignore** to exclude unnecessary files

## 🔒 Security Considerations

### Best Practices:
1. **Don't include sensitive data** in volume exports
2. **Use environment variables** for secrets
3. **Verify image integrity** after transfer
4. **Keep Docker Desktop updated**

### Data Protection:
- Volume exports may contain sensitive database data
- Consider encrypting transfer files for sensitive environments
- Use secure transfer methods (encrypted connections)

## 📚 Additional Resources

### Documentation:
- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [PowerShell Documentation](https://docs.microsoft.com/en-us/powershell/)

### Project Files:
- `docker-compose.dev.yml` - Development environment configuration
- `client/Dockerfile.dev` - Frontend container configuration
- `php-backend/Dockerfile.dev` - Backend container configuration
- `DOCKER_TESTING_GUIDE.md` - Testing with Docker

### Support:
- Check container logs for detailed error messages
- Review Docker Desktop logs for system issues
- Consult project documentation for application-specific problems

---

**Happy Transferring! 🚀🐳**
