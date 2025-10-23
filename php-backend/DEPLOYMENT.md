# Deployment Guide for Invo Backend (Laravel)

This guide covers deploying the Invo Laravel backend to various platforms.

## Prerequisites

Your deployment environment must have:
- **PHP 8.1+**
- **PostgreSQL 15+**
- **Composer**
- **Node.js 18+** (for Playwright PDF generation)
- **Chromium browser** (installed via Playwright)

## Pre-Deployment Checklist

### 1. Generate Application Key
```bash
php artisan key:generate
```
Copy the generated key to your production `.env`

### 2. Install Dependencies
```bash
# PHP dependencies
composer install --optimize-autoloader --no-dev

# Node.js dependencies (for Playwright)
npm install

# Install Chromium browser for Playwright
npx playwright install chromium --with-deps
```

### 3. Configure Environment Variables
Create a `.env` file in production (or use platform environment variables):

```bash
APP_ENV=production
APP_DEBUG=false
APP_KEY=base64:your-generated-key
APP_URL=https://api.yourdomain.com

DB_CONNECTION=pgsql
DB_HOST=your-postgres-host
DB_PORT=5432
DB_DATABASE=your-database-name
DB_USERNAME=your-database-user
DB_PASSWORD=your-database-password

CORS_ALLOWED_ORIGINS=https://app.yourdomain.com,https://yourdomain.com

PDF_GENERATION_TIMEOUT=120000
PDF_STORAGE_PATH=storage/app/public/invoices

LOG_CHANNEL=single
LOG_LEVEL=info
```

### 4. Run Migrations
```bash
php artisan migrate --force
```

### 5. Optimize for Production
```bash
# Cache configuration
php artisan config:cache

# Cache routes
php artisan route:cache

# Cache views
php artisan view:cache
```

### 6. Set Directory Permissions
```bash
chmod -R 775 storage bootstrap/cache
chown -R www-data:www-data storage bootstrap/cache
```

## Platform-Specific Deployment

### Docker Deployment

#### Dockerfile for Production
```dockerfile
FROM php:8.1-fpm-alpine

# Install system dependencies
RUN apk add --no-cache \
    postgresql-dev \
    nodejs \
    npm \
    chromium \
    nss \
    freetype \
    harfbuzz \
    ca-certificates \
    ttf-freefont

# Install PHP extensions
RUN docker-php-ext-install pdo pdo_pgsql

# Install Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# Set working directory
WORKDIR /var/www/html

# Copy application files
COPY . .

# Install dependencies
RUN composer install --optimize-autoloader --no-dev
RUN npm install
RUN npx playwright install chromium --with-deps

# Set permissions
RUN chown -R www-data:www-data storage bootstrap/cache

# Set Playwright environment variables
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright
ENV PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1

# Expose port
EXPOSE 8000

# Start server
CMD php artisan optimize && php artisan serve --host=0.0.0.0 --port=8000
```

Build and run:
```bash
docker build -t invo-backend .
docker run -p 8000:8000 --env-file .env invo-backend
```

### Heroku Deployment

1. Create `Procfile` (already created):
```
web: php artisan optimize && php artisan serve --host=0.0.0.0 --port=$PORT
```

2. Add buildpacks:
```bash
heroku buildpacks:add heroku/php
heroku buildpacks:add heroku/nodejs
```

3. Add PostgreSQL addon:
```bash
heroku addons:create heroku-postgresql:mini
```

4. Set environment variables:
```bash
heroku config:set APP_KEY=$(php artisan key:generate --show)
heroku config:set APP_ENV=production
heroku config:set APP_DEBUG=false
heroku config:set CORS_ALLOWED_ORIGINS=https://yourfrontend.com
```

5. Deploy:
```bash
git push heroku main
```

### DigitalOcean App Platform

1. Connect your GitHub repository
2. Configure build command:
```bash
composer install --optimize-autoloader --no-dev && npm install && npx playwright install chromium --with-deps
```

3. Configure run command:
```bash
php artisan optimize && php artisan serve --host=0.0.0.0 --port=8080
```

4. Add PostgreSQL database
5. Set environment variables in App Platform dashboard

### AWS EC2 / VPS Deployment

#### Using Nginx + PHP-FPM

1. Install required software:
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install PHP 8.1
sudo apt install php8.1 php8.1-fpm php8.1-pgsql php8.1-mbstring php8.1-xml php8.1-curl php8.1-zip -y

# Install PostgreSQL client
sudo apt install postgresql-client -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install nodejs -y

# Install Nginx
sudo apt install nginx -y

# Install Composer
curl -sS https://getcomposer.org/installer | php
sudo mv composer.phar /usr/local/bin/composer
```

2. Configure Nginx:
```nginx
# /etc/nginx/sites-available/invo-backend

server {
    listen 80;
    server_name api.yourdomain.com;
    root /var/www/invo-backend/public;

    add_header X-Frame-Options "SAMEORIGIN";
    add_header X-Content-Type-Options "nosniff";

    index index.php;

    charset utf-8;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location = /favicon.ico { access_log off; log_not_found off; }
    location = /robots.txt  { access_log off; log_not_found off; }

    error_page 404 /index.php;

    location ~ \.php$ {
        fastcgi_pass unix:/var/run/php/php8.1-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
    }

    location ~ /\.(?!well-known).* {
        deny all;
    }
}
```

3. Enable site:
```bash
sudo ln -s /etc/nginx/sites-available/invo-backend /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

4. Deploy application:
```bash
# Clone repository
cd /var/www
git clone https://github.com/yourusername/invo-mvp.git invo-backend
cd invo-backend/php-backend

# Install dependencies
composer install --optimize-autoloader --no-dev
npm install
npx playwright install chromium --with-deps

# Set up environment
cp .env.production .env
# Edit .env with your production values
nano .env

# Run migrations
php artisan migrate --force

# Optimize
php artisan optimize
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Set permissions
sudo chown -R www-data:www-data /var/www/invo-backend
sudo chmod -R 775 storage bootstrap/cache
```

5. Set up SSL with Let's Encrypt:
```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d api.yourdomain.com
```

## Important Production Settings

### Security
- Set `APP_DEBUG=false` in production
- Use strong, unique `APP_KEY` and `JWT_SECRET`
- Enable HTTPS/SSL
- Configure firewall to allow only necessary ports
- Keep dependencies updated

### Performance
- Use `php artisan optimize` for caching
- Configure proper PostgreSQL connection pooling
- Consider using Redis for cache/sessions (optional)
- Set appropriate `PDF_GENERATION_TIMEOUT` based on server resources

### Monitoring
- Set up error logging: `LOG_CHANNEL=single` or `LOG_CHANNEL=stack`
- Monitor PDF generation failures
- Track API response times
- Set up health check monitoring on `/api/health`

### Storage
- Ensure `storage/app/public/invoices/` directory exists and is writable
- Consider implementing PDF cleanup for old files
- Configure backups for database and generated PDFs

## Post-Deployment Testing

Test critical endpoints:

```bash
# Health check
curl https://api.yourdomain.com/api/health

# Test PDF generation
curl -X POST https://api.yourdomain.com/api/pdf/test

# Check templates
curl https://api.yourdomain.com/api/pdf/templates

# Test CORS
curl -H "Origin: https://app.yourdomain.com" \
     -H "Access-Control-Request-Method: POST" \
     -H "Access-Control-Request-Headers: Content-Type" \
     -X OPTIONS \
     https://api.yourdomain.com/api/pdf/draft
```

## Troubleshooting

### PDF Generation Issues
```bash
# Check if Chromium is installed
npx playwright install chromium --with-deps

# Check browser path
which chromium

# Test Playwright
node -e "const { chromium } = require('playwright'); (async () => { const browser = await chromium.launch(); console.log('OK'); await browser.close(); })()"
```

### Permission Issues
```bash
# Fix storage permissions
sudo chown -R www-data:www-data storage bootstrap/cache
sudo chmod -R 775 storage bootstrap/cache
```

### Database Connection Issues
```bash
# Test PostgreSQL connection
php artisan tinker
>>> DB::connection()->getPdo();
```

## Rollback Procedure

If deployment fails:

```bash
# Revert to previous version
git checkout previous-stable-tag

# Clear caches
php artisan cache:clear
php artisan config:clear
php artisan route:clear
php artisan view:clear

# Re-optimize
php artisan optimize
```

## Support

For deployment issues, check:
- Laravel logs: `storage/logs/laravel.log`
- Nginx logs: `/var/log/nginx/error.log`
- PHP-FPM logs: `/var/log/php8.1-fpm.log`

---

**Note**: This is a general deployment guide. Adjust based on your specific platform and requirements.

