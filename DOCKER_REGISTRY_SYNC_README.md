# Docker Registry Sync for Invo MVP

> Reference note: this document is kept as Docker deployment/reference material and is not the primary source of truth for the current product setup.

This guide explains how to sync your Docker build using Docker Hub registry.

## 🚀 Quick Start

### On Source Device (Current):
```powershell
# Images are already pushed to: mariostse/invo-mvp-*
# No action needed - images are live on Docker Hub
```

### On Target Device:
```powershell
# Pull images from registry
.\scripts\pull-from-registry.ps1

# Or pull and start services automatically
.\scripts\pull-from-registry.ps1 -StartServices
```

## 📦 Available Images

Your images are now available on Docker Hub:

- **mariostse/invo-mvp-server:latest** - PHP/Laravel Backend (967MB)
- **mariostse/invo-mvp-client:latest** - React Frontend (4.28GB)
- **mariostse/invo-mvp-postgres:latest** - PostgreSQL Database (391MB)

## 🔧 Manual Commands

If you prefer manual commands:

### Pull Images:
```powershell
docker pull mariostse/invo-mvp-server:latest
docker pull mariostse/invo-mvp-client:latest
docker pull mariostse/invo-mvp-postgres:latest
```

### Tag for Local Use:
```powershell
docker tag mariostse/invo-mvp-server:latest invo-mvp-server:latest
docker tag mariostse/invo-mvp-client:latest invo-mvp-client:latest
docker tag mariostse/invo-mvp-postgres:latest postgres:15-alpine
```

### Start Services:
```powershell
docker-compose -f docker-compose.dev.yml up -d
```

## 🌐 Access Your Application

After pulling and starting:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **Database**: localhost:5432

## 📋 Requirements

- Docker Desktop installed and running
- Docker Compose available
- Internet connection for pulling images
- Project source code (not included in images)

## 🔄 Updating Images

To update images on the registry:

1. **Make changes** to your code
2. **Rebuild images** locally
3. **Push updated images**:
   ```powershell
   docker push mariostse/invo-mvp-server:latest
   docker push mariostse/invo-mvp-client:latest
   docker push mariostse/invo-mvp-postgres:latest
   ```
4. **Pull on target device**:
   ```powershell
   .\scripts\pull-from-registry.ps1
   ```

## 🆘 Troubleshooting

### Common Issues:

#### Pull Failed:
- Check internet connection
- Verify Docker Hub access
- Ensure images exist in registry

#### Services Won't Start:
- Check port conflicts (3000, 8000, 5432)
- Verify docker-compose.dev.yml exists
- Check container logs: `docker-compose logs`

#### Permission Issues:
- Ensure Docker Desktop is running
- Check Docker daemon status
- Verify user permissions

## 📊 Image Sizes

- **Server**: ~967MB
- **Client**: ~4.28GB
- **Postgres**: ~391MB
- **Total**: ~5.6GB

## 🎯 Benefits

- ✅ No direct file transfer needed
- ✅ Works across internet
- ✅ Version control
- ✅ Easy updates
- ✅ Multiple device support
- ✅ Free with Docker Hub

---

**Your Docker build is now synced and ready to use on any device! 🚀🐳**
