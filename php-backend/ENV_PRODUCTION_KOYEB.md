# Koyeb Environment Variables - Copy/Paste Ready

## 🚨 IMPORTANT: Fill in the values marked with YOUR_*

Copy these environment variables to your Koyeb service (`invo-mvp`):

```env
APP_NAME=Invo Backend
APP_ENV=production
APP_DEBUG=false
APP_URL=https://ancient-rosaline-involabs-1af4e2a8.koyeb.app

# Generate this with: php artisan key:generate --show
APP_KEY=YOUR_GENERATED_APP_KEY_HERE

# Get these from your Koyeb database dashboard
DB_CONNECTION=pgsql
DB_HOST=ep-delicate-water-a2o7phqn.eu-central-1.pg.koyeb.app
DB_PORT=5432
DB_DATABASE=YOUR_DATABASE_NAME
DB_USERNAME=YOUR_DATABASE_USERNAME
DB_PASSWORD=YOUR_DATABASE_PASSWORD

# CORS - Frontend URL
CORS_ALLOWED_ORIGINS=https://invo-mvp.netlify.app,http://localhost:3000

# Generate a secure random string (32+ characters)
JWT_SECRET=YOUR_SECURE_JWT_SECRET_HERE
JWT_TTL=60
JWT_REFRESH_TTL=20160

# Server
PORT=8000

# Cache & Session
CACHE_DRIVER=file
SESSION_DRIVER=file
SESSION_LIFETIME=120
QUEUE_CONNECTION=sync

# Logging
LOG_CHANNEL=stack
LOG_LEVEL=error
```

---

## How to Set These in Koyeb:

1. Go to https://app.koyeb.com
2. Click on your `invo-mvp` service
3. Click **Settings** tab
4. Scroll to **Environment variables**
5. Click **Add variable** for each one above
6. Click **Save** and **Redeploy**

---

## How to Get Database Credentials:

1. In Koyeb dashboard, click on `invo-database`
2. Click **Connection** or **Overview** tab
3. You'll see:
   - **Host**: `ep-delicate-water-a2o7phqn.eu-central-1.pg.koyeb.app`
   - **Database**: Usually `koyebdb`
   - **User**: Usually `koyebdb_owner` or similar
   - **Password**: Click "Show" or "Reveal" to see it
   - **Port**: `5432`

---

## How to Generate APP_KEY:

### Option 1: Use existing Laravel installation
```bash
cd php-backend
php artisan key:generate --show
```

### Option 2: Generate online
Visit: https://generate-random.org/laravel-key-generator
Click "Generate Laravel Key"

The key should look like:
```
base64:aBcDeFgHiJkLmNoPqRsTuVwXyZ123456789ABCDEFG=
```

---

## How to Generate JWT_SECRET:

### Windows PowerShell:
```powershell
-join ((48..57) + (65..90) + (97..122) | Get-Random -Count 32 | ForEach-Object {[char]$_})
```

### Mac/Linux:
```bash
openssl rand -base64 32
```

### Online:
Visit: https://generate-secret.vercel.app/32

---

## ✅ Verification Steps:

After setting all variables and deploying:

1. **Check if backend is running:**
   ```bash
   curl https://ancient-rosaline-involabs-1af4e2a8.koyeb.app/api/health
   ```
   Should return: `{"status":"healthy","database":"connected",...}`

2. **Check CORS:**
   ```bash
   curl -H "Origin: https://invo-mvp.netlify.app" \
        https://ancient-rosaline-involabs-1af4e2a8.koyeb.app/api/simple
   ```

3. **Check from your frontend:**
   Open `https://invo-mvp.netlify.app` in browser console:
   ```javascript
   fetch('https://ancient-rosaline-involabs-1af4e2a8.koyeb.app/api/health')
     .then(r => r.json())
     .then(console.log)
   ```

---

## 🔍 Troubleshooting:

**Service won't start:**
- Check Koyeb logs
- Make sure APP_KEY is set
- Verify database credentials

**CORS errors:**
- Verify CORS_ALLOWED_ORIGINS exactly matches: `https://invo-mvp.netlify.app`
- No trailing slash!

**Database errors:**
- Double-check all DB_* variables
- Make sure database is not sleeping/paused

