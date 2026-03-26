# 🚀 Quick Product Testing Guide

## 🎯 What This Provides

A **lightweight testing environment** that's much faster and lighter than the full Docker setup we removed. Perfect for quick testing without heavy containers.

## ⚡ Quick Start

### Option 1: PowerShell (Recommended)
```powershell
.\test-product.ps1
```

### Option 2: Batch File
```cmd
test-product.bat
```

## 🔍 What Happens

1. **✅ Docker Check** - Verifies Docker is running
2. **🗄️ Database** - Starts lightweight PostgreSQL container (`invo_test`)
3. **🔧 Environment** - Creates `.env.test` with test credentials
4. **📦 Dependencies** - Installs npm packages
5. **🗃️ Database Setup** - Runs migrations and seeds sample data
6. **🚀 Services** - Opens separate windows for frontend and backend

## 🌐 Access Points

- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:5000  
- **Database**: localhost:5432

## 🔑 Test Credentials

- **Email**: `admin@invo.com`
- **Password**: `password123`

## 🧪 What to Test

### 1. **Dashboard & Reports** ✅
- Financial summaries (month/quarter)
- Aging report (0-30, 31-60, 61-90, 90+ days)
- Invoice status distribution
- Payment method charts

### 2. **CSV Export** ✅
- Export invoices with filters
- Export customers with history
- Export payments with details
- Proper CSV headers and formatting

### 3. **Core Features** ✅
- User authentication
- Customer management
- Invoice creation
- Payment tracking

## 🧹 Cleanup

### Option 1: PowerShell
```powershell
.\cleanup-test.ps1
```

### Option 2: Batch File
```cmd
cleanup-test.bat
```

### Manual Cleanup
```bash
docker stop postgres-invo-test
docker rm postgres-invo-test
del .env.test
```

## 💡 Benefits of This Approach

- **🚀 Fast Startup** - No heavy container builds
- **💾 Lightweight** - Only essential services
- **🔧 Easy Testing** - Separate windows for each service
- **🧹 Simple Cleanup** - One command to remove everything
- **📊 Full Functionality** - All features work as expected

## 🚨 Troubleshooting

### Port Already in Use
```bash
# Check what's using the ports
netstat -ano | findstr :3000
netstat -ano | findstr :5000
netstat -ano | findstr :5432
```

### Database Connection Issues
```bash
# Check container status
docker ps | findstr postgres-invo-test
```

### Frontend/Backend Won't Start
- Check the separate command windows for error messages
- Ensure all dependencies are installed
- Verify the `.env.test` file was created

## 🎉 Ready to Test!

Your lightweight testing environment is ready to go. This approach gives you:

- **Full product functionality** without heavy containers
- **Quick startup** for rapid testing
- **Easy cleanup** when you're done
- **Separate service windows** for better debugging

Perfect for testing the reporting system, CSV exports, and all other features! 🎯
