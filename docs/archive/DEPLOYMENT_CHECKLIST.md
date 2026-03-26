# Deployment Checklist for Invo MVP

Use this checklist when deploying your Invo application to production.

## Pre-Deployment

### Backend (Laravel)
- [ ] Copy `.env.production.example` to `.env` and fill in production values
- [ ] Generate new `APP_KEY`: `php artisan key:generate`
- [ ] Generate secure `JWT_SECRET` (at least 32 characters)
- [ ] Configure production database credentials (PostgreSQL)
- [ ] Set `APP_DEBUG=false`
- [ ] Set `APP_ENV=production`
- [ ] Configure CORS_ALLOWED_ORIGINS with your frontend URL(s)
- [ ] Update `APP_URL` to your backend domain
- [ ] Set appropriate `LOG_LEVEL` (info or error)

### Frontend (React)
- [ ] Update `REACT_APP_API_URL` to point to production backend
- [ ] Build production bundle: `npm run build`
- [ ] Test production build locally: `npx serve -s build`
- [ ] Verify API calls work with production backend
- [ ] Check that all environment variables are set

### Infrastructure
- [ ] PostgreSQL database provisioned and accessible
- [ ] Backend server has PHP 8.1+, Composer, Node.js 18+
- [ ] Frontend hosting configured (static file hosting)
- [ ] SSL certificates configured for both frontend and backend
- [ ] DNS records configured correctly
- [ ] Firewall rules allow necessary traffic

## Backend Deployment

### 1. Install Dependencies
```bash
cd php-backend
composer install --optimize-autoloader --no-dev
npm install
npx playwright install chromium --with-deps
```

### 2. Database Setup
```bash
php artisan migrate --force
```

### 3. Optimize Laravel
```bash
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan optimize
```

### 4. Set Permissions
```bash
chmod -R 775 storage bootstrap/cache
chown -R www-data:www-data storage bootstrap/cache
```

### 5. Storage Setup
```bash
php artisan storage:link
mkdir -p storage/app/public/invoices
chmod -R 775 storage/app/public/invoices
```

## Frontend Deployment

### 1. Build
```bash
cd client
npm install
npm run build
```

### 2. Deploy
Upload contents of `client/build/` to your static hosting service

### 3. Configure Redirects
Ensure your hosting service redirects all routes to `index.html` for React Router to work

## Post-Deployment Testing

### Backend Health Checks
- [ ] `GET https://api.yourdomain.com/api/health` returns 200
- [ ] `GET https://api.yourdomain.com/api/debug` returns config info
- [ ] `POST https://api.yourdomain.com/api/pdf/test` generates test PDF
- [ ] `GET https://api.yourdomain.com/api/pdf/templates` lists templates
- [ ] Check CORS headers in browser DevTools

### Frontend Testing
- [ ] Application loads without console errors
- [ ] Can create a new invoice
- [ ] Live preview updates correctly
- [ ] Can generate and download PDF
- [ ] Currency conversion works
- [ ] Company profile loads
- [ ] Dark/light mode toggle works
- [ ] Mobile responsive layout works

### Integration Testing
- [ ] Frontend can communicate with backend
- [ ] PDF generation works end-to-end
- [ ] CORS allows frontend-backend communication
- [ ] Error messages display correctly
- [ ] Loading states work properly

## Security Checks

### Backend
- [ ] APP_DEBUG is false
- [ ] Using HTTPS (SSL certificate valid)
- [ ] CORS restricted to frontend domain only
- [ ] Database credentials are secure
- [ ] JWT_SECRET is strong and unique
- [ ] Rate limiting is active (10 PDFs/min)
- [ ] File upload validation works (if applicable)
- [ ] SQL injection protection (Laravel handles this)
- [ ] XSS protection (Laravel handles this)

### Frontend
- [ ] Using HTTPS (SSL certificate valid)
- [ ] No sensitive data in localStorage
- [ ] API keys not exposed in frontend code
- [ ] Content Security Policy headers set (if applicable)
- [ ] No console.log with sensitive data in production

## Monitoring Setup

### Backend
- [ ] Laravel logs are accessible: `storage/logs/laravel.log`
- [ ] Set up log rotation to prevent disk fill
- [ ] Monitor API response times
- [ ] Monitor PDF generation success rate
- [ ] Set up alerts for errors

### Frontend
- [ ] Set up error tracking (e.g., Sentry)
- [ ] Monitor page load times
- [ ] Track user interactions (optional)
- [ ] Set up uptime monitoring

## Performance Optimization

### Backend
- [ ] Opcache enabled in PHP
- [ ] Laravel config/route/view caching enabled
- [ ] Database indexes optimized
- [ ] Appropriate Playwright timeout set
- [ ] PDF cleanup scheduled (optional)

### Frontend
- [ ] Production build is minified
- [ ] Images optimized
- [ ] Lazy loading implemented where appropriate
- [ ] Bundle size is reasonable
- [ ] CDN configured (optional)

## Backup Strategy

- [ ] Database automated backups configured
- [ ] Backup retention policy defined
- [ ] Test restore procedure documented
- [ ] Generated PDFs backup strategy (if needed)
- [ ] Code repository has tags for releases

## Rollback Plan

- [ ] Previous stable version tagged in git
- [ ] Database backup before migration
- [ ] Rollback procedure documented
- [ ] Quick rollback commands ready

## Documentation

- [ ] API documentation updated (if applicable)
- [ ] Deployment procedure documented
- [ ] Environment variables documented
- [ ] Known issues documented
- [ ] Support contact information available

## Communication

- [ ] Stakeholders notified of deployment
- [ ] Maintenance window communicated (if applicable)
- [ ] Status page updated (if applicable)
- [ ] Deployment notes shared with team

## Platform-Specific Checklists

### Docker Deployment
- [ ] Dockerfile tested and builds successfully
- [ ] Docker Compose configured correctly
- [ ] Volumes for persistent data configured
- [ ] Environment variables passed correctly
- [ ] Health checks configured

### Heroku
- [ ] Buildpacks added (PHP, Node.js)
- [ ] Procfile configured
- [ ] PostgreSQL addon provisioned
- [ ] Environment variables set via `heroku config:set`
- [ ] Dyno type selected appropriately

### AWS / VPS
- [ ] Web server installed and configured (Nginx/Apache)
- [ ] PHP-FPM configured
- [ ] Supervisor for queue workers (if needed)
- [ ] SSL certificate installed
- [ ] Firewall configured
- [ ] System monitoring tools installed

### Vercel / Netlify (Frontend)
- [ ] Build command configured: `npm run build`
- [ ] Output directory set: `build`
- [ ] Rewrites configured for SPA routing
- [ ] Environment variables set
- [ ] Custom domain configured

## Post-Launch

- [ ] Monitor for first 24-48 hours
- [ ] Check error logs regularly
- [ ] Verify all critical features work
- [ ] Collect user feedback
- [ ] Address any immediate issues
- [ ] Schedule follow-up review

---

## Quick Reference Commands

### Laravel
```bash
# Clear all caches
php artisan optimize:clear

# Re-optimize
php artisan optimize

# Check logs
tail -f storage/logs/laravel.log

# Run migrations
php artisan migrate --force
```

### Git
```bash
# Tag release
git tag -a v1.0.0 -m "Production release v1.0.0"
git push origin v1.0.0

# Quick rollback
git checkout v0.9.0
```

### Docker
```bash
# Rebuild and restart
docker-compose up -d --build

# View logs
docker-compose logs -f

# Stop all
docker-compose down
```

---

**Last Updated**: [Date]  
**Deployment Contact**: [Your Name/Team]  
**Emergency Contact**: [Contact Info]

