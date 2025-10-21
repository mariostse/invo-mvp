# Production Dockerfile for Railway (Root Level)
FROM php:8.1-apache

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

# Enable Apache mod_rewrite
RUN a2enmod rewrite

# Configure Apache for Laravel
RUN echo '<VirtualHost *:80>' >> /etc/apache2/sites-available/000-default.conf \
    && echo '    DocumentRoot /var/www/html/public' >> /etc/apache2/sites-available/000-default.conf \
    && echo '    <Directory /var/www/html/public>' >> /etc/apache2/sites-available/000-default.conf \
    && echo '        AllowOverride All' >> /etc/apache2/sites-available/000-default.conf \
    && echo '        Require all granted' >> /etc/apache2/sites-available/000-default.conf \
    && echo '    </Directory>' >> /etc/apache2/sites-available/000-default.conf \
    && echo '</VirtualHost>' >> /etc/apache2/sites-available/000-default.conf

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
    && echo 'echo "📦 Running migrations..."' >> /usr/local/bin/start.sh \
    && echo 'php artisan migrate --force' >> /usr/local/bin/start.sh \
    && echo 'echo "🔧 Optimizing for production..."' >> /usr/local/bin/start.sh \
    && echo 'php artisan config:cache' >> /usr/local/bin/start.sh \
    && echo 'php artisan route:cache' >> /usr/local/bin/start.sh \
    && echo 'php artisan view:cache' >> /usr/local/bin/start.sh \
    && echo 'echo "✅ Starting Apache..."' >> /usr/local/bin/start.sh \
    && echo 'apache2-foreground' >> /usr/local/bin/start.sh \
    && chmod +x /usr/local/bin/start.sh

# Expose port (Railway will set PORT env var)
EXPOSE 80

# Use Railway's PORT environment variable
RUN echo '#!/bin/bash' > /usr/local/bin/railway-start.sh \
    && echo 'PORT=${PORT:-80}' >> /usr/local/bin/railway-start.sh \
    && echo 'echo "🚀 Starting on port $PORT"' >> /usr/local/bin/railway-start.sh \
    && echo 'sed -i "s/Listen 80/Listen $PORT/" /etc/apache2/ports.conf' >> /usr/local/bin/railway-start.sh \
    && echo 'sed -i "s/*:80/*:$PORT/" /etc/apache2/sites-available/000-default.conf' >> /usr/local/bin/railway-start.sh \
    && echo '/usr/local/bin/start.sh' >> /usr/local/bin/railway-start.sh \
    && chmod +x /usr/local/bin/railway-start.sh

CMD ["/usr/local/bin/railway-start.sh"]
