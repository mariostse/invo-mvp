# Production Environment Variables Template

Copy this template to create your `.env` file in production.

```bash
# Production Environment Configuration Template
# Copy these values to your .env file and fill in actual production values

APP_NAME="Invo Backend"
APP_ENV=production
APP_DEBUG=false
APP_KEY=base64:your-generated-key-here
APP_URL=https://api.yourdomain.com

LOG_CHANNEL=single
LOG_LEVEL=info

# Database Configuration (PostgreSQL)
DB_CONNECTION=pgsql
DB_HOST=your-postgres-host
DB_PORT=5432
DB_DATABASE=your-production-database
DB_USERNAME=your-database-user
DB_PASSWORD=your-database-password

# Cache & Session
CACHE_DRIVER=file
FILESYSTEM_DISK=local
QUEUE_CONNECTION=sync
SESSION_DRIVER=file
SESSION_LIFETIME=120

# CORS Configuration (comma-separated list of allowed origins)
CORS_ALLOWED_ORIGINS=https://app.yourdomain.com,https://yourdomain.com

# JWT Configuration (generate secure keys for production)
JWT_SECRET=your-secure-jwt-secret-key-here
JWT_TTL=60
JWT_REFRESH_TTL=20160

# PDF Generation Configuration
PDF_GENERATION_TIMEOUT=120000
PDF_STORAGE_PATH=storage/app/public/invoices

# Mail Configuration (optional - for future features)
MAIL_MAILER=smtp
MAIL_HOST=your-mail-host
MAIL_PORT=587
MAIL_USERNAME=your-mail-username
MAIL_PASSWORD=your-mail-password
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS="noreply@yourdomain.com"
MAIL_FROM_NAME="${APP_NAME}"

# Node.js Path (for Playwright PDF generation)
# Adjust based on your server's Node.js installation
NODE_PATH=/usr/local/bin/node
```

## How to Use

1. **Copy the template above** to a new `.env` file in your production environment:
   ```bash
   cd php-backend
   nano .env
   # Paste the template above
   ```

2. **Generate APP_KEY**:
   ```bash
   php artisan key:generate
   ```

3. **Generate secure JWT_SECRET**:
   ```bash
   php artisan jwt:secret
   # OR manually generate a random string:
   openssl rand -base64 32
   ```

4. **Fill in your actual values**:
   - Replace database credentials with your PostgreSQL details
   - Replace `yourdomain.com` with your actual domain
   - Update all placeholder values

5. **Verify configuration**:
   ```bash
   php artisan config:clear
   php artisan config:cache
   php artisan tinker
   >>> config('app.url')
   >>> config('database.connections.pgsql.host')
   ```

## Important Notes

- **Never commit `.env` files to Git** - they contain sensitive credentials
- Use strong, unique keys for `APP_KEY` and `JWT_SECRET`
- Ensure `APP_DEBUG=false` in production
- CORS origins should only include your actual frontend domain(s)
- Test all database connections before going live
- Keep a secure backup of your production `.env` file

## Platform-Specific Environment Variables

### Heroku
Set via command line:
```bash
heroku config:set APP_KEY=$(php artisan key:generate --show)
heroku config:set APP_ENV=production
heroku config:set APP_DEBUG=false
```

### Docker
Pass via `docker-compose.yml` or `--env-file`:
```bash
docker run --env-file .env.production your-image
```

### AWS / VPS
Create `.env` file directly on the server:
```bash
sudo nano /var/www/your-app/.env
```

