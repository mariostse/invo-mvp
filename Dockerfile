# Production Dockerfile for Railway (Root Level)
FROM php:8.1-cli

# Set working directory
WORKDIR /var/www/html

# Install system dependencies
RUN apt-get update && apt-get install -y \
    git \
    curl \
    libpng-dev \
    libonig-dev \
    libxml2-dev \
    libzip-dev \
    zip \
    unzip \
    postgresql-client \
    libpq-dev \
    wget \
    gnupg \
    ca-certificates \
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
    xdg-utils \
    && docker-php-ext-install pdo pdo_pgsql mbstring exif pcntl bcmath gd zip

# Install Node.js 18.x
RUN curl -fsSL https://deb.nodesource.com/setup_18.x | bash - \
    && apt-get install -y nodejs

# Install Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# No Apache configuration needed for Laravel built-in server

# Copy PHP backend code
COPY php-backend/ .

# Create necessary directories and set permissions BEFORE installing dependencies
RUN mkdir -p bootstrap/cache storage/app/public/invoices \
    && chown -R www-data:www-data /var/www/html \
    && chmod -R 755 /var/www/html \
    && chmod -R 775 storage bootstrap/cache

# Install dependencies
RUN npm ci --only=production \
    && npx playwright install chromium --with-deps \
    && composer install --no-dev --optimize-autoloader --no-interaction --ignore-platform-reqs

# Set final permissions
RUN chown -R www-data:www-data /var/www/html \
    && chmod -R 755 /var/www/html \
    && chmod -R 775 storage bootstrap/cache \
    && chmod -R 775 storage/app/public/invoices

# Create startup script for Railway
RUN echo '#!/bin/bash' > /usr/local/bin/start.sh \
    && echo 'echo "🚀 Starting Invo Backend..."' >> /usr/local/bin/start.sh \
    && echo 'echo "📝 Creating .env file..."' >> /usr/local/bin/start.sh \
    && echo 'if [ ! -f .env ]; then' >> /usr/local/bin/start.sh \
    && echo '  echo "Creating .env from environment variables..."' >> /usr/local/bin/start.sh \
    && echo '  cat > .env << EOF' >> /usr/local/bin/start.sh \
    && echo 'APP_NAME="${APP_NAME:-Laravel}"' >> /usr/local/bin/start.sh \
    && echo 'APP_ENV="${APP_ENV:-production}"' >> /usr/local/bin/start.sh \
    && echo 'APP_KEY="${APP_KEY:-}"' >> /usr/local/bin/start.sh \
    && echo 'APP_DEBUG="${APP_DEBUG:-false}"' >> /usr/local/bin/start.sh \
    && echo 'APP_URL="${APP_URL:-https://${{RAILWAY_PRIVATE_DOMAIN}}}"' >> /usr/local/bin/start.sh \
    && echo 'DB_CONNECTION="${DB_CONNECTION:-pgsql}"' >> /usr/local/bin/start.sh \
    && echo 'DB_HOST="${PGHOST:-127.0.0.1}"' >> /usr/local/bin/start.sh \
    && echo 'DB_PORT="${PGPORT:-5432}"' >> /usr/local/bin/start.sh \
    && echo 'DB_DATABASE="${PGDATABASE:-forge}"' >> /usr/local/bin/start.sh \
    && echo 'DB_USERNAME="${PGUSER:-forge}"' >> /usr/local/bin/start.sh \
    && echo 'DB_PASSWORD="${PGPASSWORD:-}"' >> /usr/local/bin/start.sh \
    && echo 'DATABASE_URL="${DATABASE_PRIVATE_URL:-}"' >> /usr/local/bin/start.sh \
    && echo 'CACHE_DRIVER="${CACHE_DRIVER:-file}"' >> /usr/local/bin/start.sh \
    && echo 'SESSION_DRIVER="${SESSION_DRIVER:-file}"' >> /usr/local/bin/start.sh \
    && echo 'SESSION_LIFETIME="${SESSION_LIFETIME:-120}"' >> /usr/local/bin/start.sh \
    && echo 'LOG_CHANNEL="${LOG_CHANNEL:-stack}"' >> /usr/local/bin/start.sh \
    && echo 'LOG_LEVEL="${LOG_LEVEL:-info}"' >> /usr/local/bin/start.sh \
    && echo 'EOF' >> /usr/local/bin/start.sh \
    && echo 'fi' >> /usr/local/bin/start.sh \
    && echo 'echo "🔍 Debug: Database connection details..."' >> /usr/local/bin/start.sh \
    && echo 'echo "PGHOST: $PGHOST"' >> /usr/local/bin/start.sh \
    && echo 'echo "PGPORT: $PGPORT"' >> /usr/local/bin/start.sh \
    && echo 'echo "PGDATABASE: $PGDATABASE"' >> /usr/local/bin/start.sh \
    && echo 'echo "PGUSER: $PGUSER"' >> /usr/local/bin/start.sh \
    && echo 'echo "PGPASSWORD: [REDACTED]"' >> /usr/local/bin/start.sh \
    && echo 'echo "🔍 Debug: Checking if PostgreSQL service is connected..."' >> /usr/local/bin/start.sh \
    && echo 'if [ -z "$PGHOST" ]; then' >> /usr/local/bin/start.sh \
    && echo '  echo "⚠️  WARNING: PostgreSQL variables are empty!"' >> /usr/local/bin/start.sh \
    && echo '  echo "Make sure PostgreSQL service is connected to this app in Railway"' >> /usr/local/bin/start.sh \
    && echo 'else' >> /usr/local/bin/start.sh \
    && echo '  echo "✅ PostgreSQL variables are set"' >> /usr/local/bin/start.sh \
    && echo 'fi' >> /usr/local/bin/start.sh \
    && echo 'echo "🔑 Checking APP_KEY..."' >> /usr/local/bin/start.sh \
    && echo 'if [ -z "$APP_KEY" ]; then' >> /usr/local/bin/start.sh \
    && echo '  echo "⚠️  APP_KEY not set, generating one..."' >> /usr/local/bin/start.sh \
    && echo '  php artisan key:generate --force' >> /usr/local/bin/start.sh \
    && echo 'else' >> /usr/local/bin/start.sh \
    && echo '  echo "✅ APP_KEY is set"' >> /usr/local/bin/start.sh \
    && echo 'fi' >> /usr/local/bin/start.sh \
    && echo 'echo "📦 Running migrations..."' >> /usr/local/bin/start.sh \
    && echo 'php artisan migrate --force' >> /usr/local/bin/start.sh \
    && echo 'echo "🔧 Clearing caches first..."' >> /usr/local/bin/start.sh \
    && echo 'php artisan config:clear' >> /usr/local/bin/start.sh \
    && echo 'php artisan route:clear' >> /usr/local/bin/start.sh \
    && echo 'php artisan view:clear' >> /usr/local/bin/start.sh \
    && echo 'echo "🔧 Optimizing for production..."' >> /usr/local/bin/start.sh \
    && echo 'php artisan config:cache' >> /usr/local/bin/start.sh \
    && echo 'php artisan route:cache' >> /usr/local/bin/start.sh \
    && echo 'php artisan view:cache' >> /usr/local/bin/start.sh \
    && echo 'echo "✅ Starting Laravel server..."' >> /usr/local/bin/start.sh \
    && echo 'php artisan serve --host=0.0.0.0 --port=${PORT:-8000}' >> /usr/local/bin/start.sh \
    && chmod +x /usr/local/bin/start.sh

# Expose port (Railway will set PORT env var)
EXPOSE 8000

CMD ["/usr/local/bin/start.sh"]
