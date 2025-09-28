# Invoice System PHP Backend Setup Guide

## Quick Start

This guide will help you get the PHP invoice management system backend up and running with PDF generation, template system, and email functionality.

## Prerequisites

- PHP 8.1+ with extensions: BCMath, Ctype, cURL, DOM, Fileinfo, JSON, Mbstring, OpenSSL, PCRE, PDO, Tokenizer, XML
- Composer 2.0+
- PostgreSQL 12+ or MySQL 8.0+
- Git

## Installation

### 1. Clone and Install Dependencies

```bash
cd php-backend
composer install
```

### 2. Environment Configuration

Create a `.env` file in the php-backend directory:

```bash
# Copy example file
cp env.example .env

# Edit with your values
nano .env
```

**Required Environment Variables:**

```bash
# Application
APP_NAME="Invo Backend"
APP_ENV=local
APP_DEBUG=true
APP_URL=http://localhost:8000

# Database
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=invo_db
DB_USERNAME=postgres
DB_PASSWORD=your_password

# JWT
JWT_SECRET=your_super_secret_jwt_key_here
JWT_TTL=60

# Email (Development)
MAIL_MAILER=smtp
MAIL_HOST=mailpit
MAIL_PORT=1025
# For production, use: MAIL_MAILER=smtp with proper SMTP settings

```

### 3. Generate Application Key

```bash
php artisan key:generate
```

### 4. Database Setup

```bash
# Create database
createdb invo_db

# Run migrations
php artisan migrate

# Seed with sample data
php artisan db:seed
```

### 5. Storage Setup

```bash
# Create storage links
php artisan storage:link

# Set permissions
chmod -R 775 storage bootstrap/cache
```

### 6. Start Development Server

```bash
# Start Laravel development server
php artisan serve

# Or use Laravel Sail (Docker)
./vendor/bin/sail up
```

## Features Available

### ✅ PDF Generation
- High-quality PDF invoices using DomPDF
- Multiple paper sizes (A4, Letter, Legal)
- Template-based generation
- Custom styling and branding

### ✅ Template System
- 3 built-in templates (Modern, Classic, Minimal)
- Custom template creation
- Real-time customization
- Template management (save, edit, delete, copy)

### ✅ Email Service
- Invoice delivery emails
- Payment reminders
- Payment confirmations
- PDF attachments
- PHPMailer integration

### ✅ API Endpoints
- Invoice CRUD operations
- PDF generation and preview
- Email delivery
- Template management
- Customer management
- User authentication

### ⚠️ Authentication (Not Implemented)
- Laravel Sanctum for API authentication (configured but not used)
- JWT token support (configured but not used)
- Password reset functionality (planned)

## API Documentation

### Authentication Endpoints (Not Implemented)

```bash
# These endpoints are documented but not implemented
POST /api/auth/login          # User login (planned)
POST /api/auth/register       # User registration (planned)
POST /api/auth/logout         # User logout (planned)
GET  /api/auth/me            # Get current user (planned)
```

### Invoice Endpoints

```bash
GET    /api/invoices              # List invoices
POST   /api/invoices              # Create invoice
GET    /api/invoices/{id}         # Get invoice
PUT    /api/invoices/{id}         # Update invoice
DELETE /api/invoices/{id}         # Delete invoice
POST   /api/invoices/{id}/send    # Send invoice via email
GET    /api/invoices/{id}/pdf     # Generate PDF
GET    /api/invoices/{id}/preview # Preview invoice
```

### Template Endpoints

```bash
GET    /api/templates              # List templates
POST   /api/templates              # Create template
GET    /api/templates/{id}         # Get template
PUT    /api/templates/{id}         # Update template
DELETE /api/templates/{id}        # Delete template
POST   /api/templates/{id}/customize # Customize template
POST   /api/templates/{id}/preview   # Preview template
```

### Customer Endpoints

```bash
GET    /api/customers              # List customers
POST   /api/customers              # Create customer
GET    /api/customers/{id}         # Get customer
PUT    /api/customers/{id}         # Update customer
DELETE /api/customers/{id}         # Delete customer
```

## Testing the System

### 1. Health Check

```bash
curl http://localhost:8000/api/health
```

Expected response:
```json
{
    "status": "ok",
    "timestamp": "2024-01-01T00:00:00.000000Z",
    "version": "1.0.0"
}
```

### 2. Test Authentication (Not Available)

```bash
# Authentication endpoints are not implemented
# These examples are for future reference when auth is added

# Register a user (planned)
# curl -X POST http://localhost:8000/api/auth/register \
#   -H "Content-Type: application/json" \
#   -d '{
#     "email": "test@example.com",
#     "password": "password123",
#     "first_name": "Test",
#     "last_name": "User"
#   }'

# Login (planned)
# curl -X POST http://localhost:8000/api/auth/login \
#   -H "Content-Type: application/json" \
#   -d '{
#     "email": "test@example.com",
#     "password": "password123"
#   }'
```

### 3. Test Invoice Creation

```bash
# Create an invoice (no authentication required for MVP)
curl -X POST http://localhost:8000/api/invoices \
  -H "Content-Type: application/json" \
  -d '{
    "customer_id": 1,
    "template_id": 1,
    "due_date": "2024-02-01",
    "line_items": [
      {
        "description": "Web Development",
        "quantity": 10,
        "unit_price": 100.00,
        "tax_percentage": 10
      }
    ],
    "subtotal": 1000.00,
    "tax_amount": 100.00,
    "total_amount": 1100.00
  }'
```

## Production Deployment

### 1. Environment Setup

```bash
# Set production environment
APP_ENV=production
APP_DEBUG=false

# Use production database
DB_CONNECTION=pgsql
DB_HOST=your_production_host
DB_DATABASE=invo_db_prod
DB_USERNAME=your_production_user
DB_PASSWORD=your_production_password

# Use production email service
MAIL_MAILER=smtp
MAIL_HOST=your_smtp_host
MAIL_PORT=587
MAIL_USERNAME=your_smtp_username
MAIL_PASSWORD=your_smtp_password
MAIL_ENCRYPTION=tls
```

### 2. Optimize for Production

```bash
# Clear and cache configuration
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Optimize autoloader
composer install --optimize-autoloader --no-dev
```

### 3. Web Server Configuration

#### Nginx Configuration

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/php-backend/public;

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

#### Apache Configuration

```apache
<VirtualHost *:80>
    ServerName your-domain.com
    DocumentRoot /path/to/php-backend/public

    <Directory /path/to/php-backend/public>
        AllowOverride All
        Require all granted
    </Directory>

    ErrorLog ${APACHE_LOG_DIR}/invo_error.log
    CustomLog ${APACHE_LOG_DIR}/invo_access.log combined
</VirtualHost>
```

## Troubleshooting

### Common Issues

1. **Permission Errors**
   ```bash
   chmod -R 775 storage bootstrap/cache
   chown -R www-data:www-data storage bootstrap/cache
   ```

2. **Database Connection Issues**
   - Check database credentials in `.env`
   - Ensure database server is running
   - Verify database exists

3. **PDF Generation Issues**
   - Check DomPDF installation
   - Verify storage permissions
   - Check memory limits

4. **Email Issues**
   - Verify SMTP settings
   - Check firewall settings
   - Test with mailpit for development

### Logs

```bash
# View application logs
tail -f storage/logs/laravel.log

# View web server logs
tail -f /var/log/nginx/error.log
tail -f /var/log/apache2/error.log
```

## Development Tools

### Laravel Tinker
```bash
php artisan tinker
```

### Database Management
```bash
php artisan migrate:status
php artisan migrate:rollback
php artisan db:seed --class=SpecificSeeder
```

### Queue Management
```bash
php artisan queue:work
php artisan queue:failed
php artisan queue:retry all
```

## Support

For issues and questions:
1. Check the logs in `storage/logs/`
2. Verify environment configuration
3. Check database connectivity
4. Review API documentation

The PHP backend provides full feature parity with the original Node.js backend while leveraging Laravel's robust ecosystem and PHP's performance optimizations.
