# Koyeb Backend Deployment Guide

## Overview
This guide will help you connect your Netlify frontend (`invo-mvp.netlify.app`) to your Koyeb backend.

## Current Setup
- **Frontend**: `https://invo-mvp.netlify.app` (Netlify)
- **Backend**: `https://ancient-rosaline-involabs-1af4e2a8.koyeb.app` (Koyeb)
- **Database**: `ep-delicate-water-a2o7phqn.eu-central-1.pg.koyeb.app` (Koyeb PostgreSQL)

---

## Step 1: Configure Koyeb Environment Variables

In your Koyeb dashboard for the `invo-mvp` service, add these environment variables:

### Essential Variables

```env
APP_NAME=Invo Backend
APP_ENV=production
APP_DEBUG=false
APP_URL=https://ancient-rosaline-involabs-1af4e2a8.koyeb.app

# Laravel Key (IMPORTANT: Generate a new one!)
APP_KEY=base64:YOUR_GENERATED_KEY_HERE

# Database Configuration (from your Koyeb database)
DB_CONNECTION=pgsql
DB_HOST=ep-delicate-water-a2o7phqn.eu-central-1.pg.koyeb.app
DB_PORT=5432
DB_DATABASE=koyebdb
DB_USERNAME=koyebdb_owner
DB_PASSWORD=YOUR_DATABASE_PASSWORD_FROM_KOYEB

# CORS - Allow your Netlify frontend
CORS_ALLOWED_ORIGINS=https://invo-mvp.netlify.app,http://localhost:3000

# JWT Configuration (Generate secure secrets!)
JWT_SECRET=YOUR_SECURE_JWT_SECRET_HERE
JWT_TTL=60
JWT_REFRESH_TTL=20160

# Server Configuration
PORT=8000

# Cache & Session
CACHE_DRIVER=file
SESSION_DRIVER=file
SESSION_LIFETIME=120

# Queue
QUEUE_CONNECTION=sync

# Logging
LOG_CHANNEL=stack
LOG_LEVEL=error
```

### How to Get Database Credentials from Koyeb:

1. Go to your Koyeb dashboard
2. Click on `invo-database`
3. Look for **Connection Details** - you'll find:
   - Host: `ep-delicate-water-a2o7phqn.eu-central-1.pg.koyeb.app`
   - Database name (usually `koyebdb`)
   - Username (usually `koyebdb_owner`)
   - Password (copy this securely)
   - Port: `5432`

### How to Generate APP_KEY:

Run this command locally in your `php-backend` directory:

```bash
php artisan key:generate --show
```

Copy the output (it will look like `base64:xxxxxxxxxxxxx`) and use it as `APP_KEY`.

### How to Generate JWT_SECRET:

Generate a secure random string. You can use:

```bash
# On Windows PowerShell
-join ((48..57) + (65..90) + (97..122) | Get-Random -Count 32 | ForEach-Object {[char]$_})

# Or online at: https://generate-secret.vercel.app/32
```

---

## Step 2: Configure Koyeb Service Settings

In your Koyeb `invo-mvp` service settings:

### Build Configuration
- **Builder**: Docker
- **Dockerfile**: `php-backend/Dockerfile.koyeb`
- **Build context**: `/`

### Port Configuration
- **Port**: `8000` (the Dockerfile exposes this port)

### Health Checks (Optional but recommended)
- **HTTP Path**: `/api/health` (you may need to create this endpoint)
- **Port**: `8000`

---

## Step 3: Create a Health Check Endpoint (Optional)

Add this to your `php-backend/routes/api.php`:

```php
// Health check endpoint for Koyeb
Route::get('/health', function () {
    try {
        // Check database connection
        DB::connection()->getPdo();
        return response()->json([
            'status' => 'healthy',
            'database' => 'connected',
            'timestamp' => now()->toISOString()
        ], 200);
    } catch (\Exception $e) {
        return response()->json([
            'status' => 'unhealthy',
            'database' => 'disconnected',
            'error' => $e->getMessage()
        ], 503);
    }
});
```

---

## Step 4: Deploy to Koyeb

1. **Commit your changes**:
   ```bash
   git add .
   git commit -m "Configure for Koyeb deployment"
   git push origin main
   ```

2. **In Koyeb Dashboard**:
   - Go to your `invo-mvp` service
   - Click **Deploy** or **Redeploy**
   - Koyeb will pull from your GitHub repo and build using `Dockerfile.koyeb`

---

## Step 5: Redeploy Netlify Frontend

After configuring Koyeb, redeploy your Netlify site:

1. Go to Netlify dashboard
2. Click on `invo-mvp` site
3. Go to **Deploys** tab
4. Click **Trigger deploy** → **Clear cache and deploy site**

This ensures the frontend uses the new `REACT_APP_API_URL` from `netlify.toml`.

---

## Step 6: Test the Connection

Once both services are deployed, test the connection:

### 1. Test Backend Health
```bash
curl https://ancient-rosaline-involabs-1af4e2a8.koyeb.app/api/health
```

### 2. Test CORS
```bash
curl -H "Origin: https://invo-mvp.netlify.app" \
     -H "Access-Control-Request-Method: GET" \
     -H "Access-Control-Request-Headers: Content-Type" \
     -X OPTIONS \
     https://ancient-rosaline-involabs-1af4e2a8.koyeb.app/api/health
```

### 3. Test from Browser
Open your browser console at `https://invo-mvp.netlify.app` and run:

```javascript
fetch(`${process.env.REACT_APP_API_URL}/api/health`)
  .then(r => r.json())
  .then(console.log)
  .catch(console.error)
```

---

## Troubleshooting

### Issue: Service won't start
- Check Koyeb logs for errors
- Verify all environment variables are set correctly
- Ensure `APP_KEY` is properly generated
- Check database credentials

### Issue: CORS errors in browser
- Verify `CORS_ALLOWED_ORIGINS` includes `https://invo-mvp.netlify.app`
- No trailing slashes in the origin URL
- Check that the backend CORS middleware is working

### Issue: Database connection fails
- Double-check database credentials from Koyeb dashboard
- Ensure `DB_HOST` is the external connection string
- Verify the database is running (not sleeping)

### Issue: 502 Bad Gateway
- Check that the app is listening on the correct PORT
- Verify the Dockerfile exposes port 8000
- Check Koyeb logs for startup errors

### Issue: Frontend can't reach backend
- Verify `REACT_APP_API_URL` is set correctly in Netlify
- Make sure you redeployed Netlify after changing `netlify.toml`
- Check browser console for actual error messages

---

## Quick Reference: API Endpoints Structure

Your Laravel backend should respond at:
- Base URL: `https://ancient-rosaline-involabs-1af4e2a8.koyeb.app`
- API Routes: `https://ancient-rosaline-involabs-1af4e2a8.koyeb.app/api/*`

Example endpoints:
- `POST /api/auth/login`
- `POST /api/auth/register`
- `GET /api/invoices`
- `POST /api/invoices`
- etc.

---

## Security Checklist

- [ ] `APP_DEBUG=false` in production
- [ ] Strong `APP_KEY` generated
- [ ] Secure `JWT_SECRET` generated
- [ ] Database password is secure
- [ ] CORS only allows your Netlify domain
- [ ] `APP_ENV=production`

---

## Next Steps After Deployment

1. **Monitor Logs**: Check Koyeb logs regularly for errors
2. **Set up Monitoring**: Use Koyeb's built-in metrics
3. **Database Backups**: Koyeb free tier may have limitations
4. **SSL/HTTPS**: Both Netlify and Koyeb provide this automatically
5. **Custom Domain** (Optional): Configure custom domains in both platforms

---

## Need Help?

- **Koyeb Logs**: Check the logs in Koyeb dashboard under your service
- **Netlify Logs**: Check deploy logs in Netlify dashboard
- **Browser Console**: Check for CORS or network errors
- **Laravel Logs**: Available in Koyeb service logs (storage/logs/laravel.log)

