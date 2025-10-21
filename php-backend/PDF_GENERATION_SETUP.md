# PDF Generation Setup Guide

This guide explains how PDF generation works in the Invo MVP application using Playwright.

## 🏗️ Architecture Overview

The application uses **PlaywrightPdfService** for PDF generation:

### Primary Service: PlaywrightPdfService
- **Location**: `php-backend/app/Services/PlaywrightPdfService.php`
- **Technology**: Playwright + Chromium browser
- **Quality**: High-quality PDFs with accurate CSS rendering
- **Use Case**: All PDF generation (invoices, reports, etc.)

## 🐳 Docker Integration

### Updated Dockerfile.dev Features

The Docker container now includes:

```dockerfile
# Node.js 18.x installation
RUN curl -fsSL https://deb.nodesource.com/setup_18.x | bash - \
    && apt-get install -y nodejs

# Playwright installation
RUN npm install
RUN npx playwright install chromium

# Browser dependencies
RUN apt-get install -y \
    fonts-liberation \
    libasound2 \
    libatk-bridge2.0-0 \
    libatk1.0-0 \
    libatspi2.0-0 \
    libcups2 \
    libdbus-1-3 \
    libdrm2 \
    libgtk-3-0 \
    libnspr4 \
    libnss3 \
    libx11-xcb1 \
    libxcomposite1 \
    libxdamage1 \
    libxfixes3 \
    libxrandr2 \
    libxss1 \
    libxtst6 \
    xdg-utils
```

### Environment Variables

```yaml
# PDF Generation Configuration
PDF_GENERATION_TIMEOUT: 120000
PDF_STORAGE_PATH: storage/app/public/invoices
```

## 🧪 Testing PDF Generation

### Test Script
A test script is included: `php-backend/test-pdf-generation.js`

**Run the test:**
```bash
# Inside the Docker container
node /var/www/html/test-pdf-generation.js

# Or use the verification script
/usr/local/bin/verify-pdf-generation.sh
```

### Manual Testing
```bash
# Test via API endpoint
curl -X POST http://localhost:8000/api/pdf/test \
  -H "Content-Type: application/json" \
  -d '{"template": "modern"}'
```

## 🔧 Troubleshooting

### Common Issues

#### 1. Chrome Executable Not Found
**Error**: `Playwright Chrome executable not found`

**Solution**:
```bash
# Check if Playwright browsers are installed
npx playwright install chromium

# Verify installation
ls -la /root/.cache/ms-playwright/chromium-*/
```

#### 2. Permission Denied
**Error**: `Permission denied` when generating PDFs

**Solution**:
```bash
# Fix permissions
chown -R www-data:www-data /var/www/html/storage
chmod -R 775 /var/www/html/storage/app/public/invoices
```

#### 3. Memory Issues
**Error**: `Out of memory` or browser crashes

**Solution**:
- Increase Docker memory allocation
- Add `--disable-dev-shm-usage` flag (already included)
- Reduce PDF complexity

#### 4. Font Rendering Issues
**Error**: PDFs missing fonts or incorrect rendering

**Solution**:
```bash
# Install additional fonts
apt-get install -y fonts-liberation fonts-dejavu-core
```

### Debug Commands

```bash
# Check Node.js version
node --version

# Check Playwright installation
npx playwright --version

# List installed browsers
npx playwright install --dry-run

# Test browser launch
node -e "const {chromium} = require('playwright'); chromium.launch().then(b => {console.log('Browser launched successfully'); b.close();})"
```

## 📁 File Structure

```
php-backend/
├── app/Services/
│   └── PlaywrightPdfService.php    # PDF service
├── app/Templates/PDF/             # PDF templates
│   ├── modern/
│   ├── clean/
│   ├── classic/
│   └── professional/
├── test-pdf-generation.js         # Test script
└── Dockerfile.dev                 # Updated Dockerfile
```

## 🚀 Deployment Checklist

Before deploying to production:

- [ ] Verify Node.js is installed
- [ ] Confirm Playwright browsers are installed
- [ ] Test PDF generation with sample data
- [ ] Check storage permissions
- [ ] Verify Chrome executable path
- [ ] Test with different templates
- [ ] Monitor memory usage
- [ ] Check logs for errors

## 📊 Performance Notes

- **Memory Usage**: ~200-500MB per PDF generation
- **Generation Time**: 2-5 seconds per PDF
- **Concurrent Limit**: Recommended max 3 simultaneous generations
- **Storage**: PDFs stored in `storage/app/public/invoices/`

## 🔄 API Endpoints

- `POST /api/pdf/draft` - Generate PDF from form data
- `POST /api/pdf/generate` - Generate PDF from saved invoice
- `GET /api/pdf/download` - Download generated PDF
- `GET /api/pdf/templates` - List available templates
- `POST /api/pdf/test` - Test PDF generation

## 📝 Logs

PDF generation logs are available in:
- Laravel logs: `storage/logs/laravel.log`
- Container logs: `docker logs invo-mvp-server-dev`

Look for entries with:
- `Starting Playwright PDF generation`
- `Playwright PDF generation completed successfully`
- `Playwright PDF generation failed`
