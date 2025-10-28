# ✅ Netlify + Koyeb Connection Checklist

## Quick Setup Steps

### 1. ✅ Update Frontend Config (DONE)
- [x] Updated `client/netlify.toml` with Koyeb backend URL
- [x] Updated backend health endpoint with database check

### 2. 🔧 Configure Koyeb Backend

#### A. Set Environment Variables in Koyeb
Go to your `invo-mvp` service in Koyeb → Settings → Environment Variables

Add these (see `php-backend/ENV_PRODUCTION_KOYEB.md` for details):

```
APP_NAME=Invo Backend
APP_ENV=production
APP_DEBUG=false
APP_URL=https://ancient-rosaline-involabs-1af4e2a8.koyeb.app
APP_KEY=[Generate with: php artisan key:generate --show]

DB_CONNECTION=pgsql
DB_HOST=ep-delicate-water-a2o7phqn.eu-central-1.pg.koyeb.app
DB_PORT=5432
DB_DATABASE=[Get from Koyeb database dashboard]
DB_USERNAME=[Get from Koyeb database dashboard]
DB_PASSWORD=[Get from Koyeb database dashboard]

CORS_ALLOWED_ORIGINS=https://invo-mvp.netlify.app,http://localhost:3000

JWT_SECRET=[Generate a secure 32+ char string]
JWT_TTL=60
JWT_REFRESH_TTL=20160

PORT=8000
CACHE_DRIVER=file
SESSION_DRIVER=file
SESSION_LIFETIME=120
QUEUE_CONNECTION=sync
LOG_CHANNEL=stack
LOG_LEVEL=error
```

#### B. Configure Koyeb Build Settings
- **Builder**: Docker
- **Dockerfile**: `php-backend/Dockerfile.koyeb`
- **Port**: 8000

### 3. 📦 Deploy Changes

#### A. Commit and Push
```bash
git add .
git commit -m "Configure Netlify and Koyeb connection"
git push origin main
```

#### B. Deploy Koyeb
- Go to Koyeb dashboard → `invo-mvp` service
- Click **Redeploy**
- Wait for deployment to complete

#### C. Deploy Netlify
- Go to Netlify dashboard → your site
- Go to **Deploys** tab
- Click **Trigger deploy** → **Clear cache and deploy site**

### 4. 🧪 Test the Connection

#### Test 1: Backend Health
```bash
curl https://ancient-rosaline-involabs-1af4e2a8.koyeb.app/api/health
```
**Expected**: `{"status":"healthy","database":"connected",...}`

#### Test 2: Simple Endpoint
```bash
curl https://ancient-rosaline-involabs-1af4e2a8.koyeb.app/api/simple
```
**Expected**: `{"message":"Simple endpoint working",...}`

#### Test 3: CORS Check
```bash
curl -H "Origin: https://invo-mvp.netlify.app" \
     -H "Access-Control-Request-Method: GET" \
     -X OPTIONS \
     https://ancient-rosaline-involabs-1af4e2a8.koyeb.app/api/health
```
**Expected**: Should return with CORS headers

#### Test 4: Frontend to Backend
1. Open `https://invo-mvp.netlify.app` in browser
2. Open Developer Console (F12)
3. Run:
```javascript
fetch('https://ancient-rosaline-involabs-1af4e2a8.koyeb.app/api/health')
  .then(r => r.json())
  .then(data => console.log('✅ Connected!', data))
  .catch(err => console.error('❌ Error:', err))
```

### 5. 🔍 Troubleshooting

**Problem: Service won't start**
- Check Koyeb logs (in Koyeb dashboard)
- Verify APP_KEY is set correctly
- Check database credentials

**Problem: CORS errors in browser console**
- Verify CORS_ALLOWED_ORIGINS in Koyeb (no trailing slash!)
- Make sure backend is deployed with the updated config
- Check browser console for exact error

**Problem: Can't connect to database**
- Double-check database credentials from Koyeb
- Make sure database service is running (not sleeping)
- Check DB_HOST is the external URL

**Problem: 502 Bad Gateway**
- Check Koyeb logs for startup errors
- Verify PORT=8000 environment variable is set
- Make sure Dockerfile.koyeb is being used

---

## 📚 Additional Resources

- **Full Guide**: See `KOYEB_DEPLOYMENT_GUIDE.md`
- **Environment Variables**: See `php-backend/ENV_PRODUCTION_KOYEB.md`
- **Koyeb Dashboard**: https://app.koyeb.com
- **Netlify Dashboard**: https://app.netlify.com

---

## 🎯 Success Criteria

- [ ] Backend health endpoint returns "healthy"
- [ ] Frontend can fetch from backend without CORS errors
- [ ] Database connection is working
- [ ] No errors in Koyeb logs
- [ ] No errors in Netlify logs
- [ ] No errors in browser console

---

## 💡 Quick Commands Reference

### Generate APP_KEY
```bash
php artisan key:generate --show
```

### Generate JWT_SECRET (PowerShell)
```powershell
-join ((48..57) + (65..90) + (97..122) | Get-Random -Count 32 | ForEach-Object {[char]$_})
```

### Check Backend Logs (Koyeb)
Go to: Koyeb Dashboard → invo-mvp → Logs tab

### Check Frontend Logs (Netlify)
Go to: Netlify Dashboard → Site → Deploys → [Latest Deploy] → Deploy log

### Test API from Command Line
```bash
# Health check
curl https://ancient-rosaline-involabs-1af4e2a8.koyeb.app/api/health

# Debug info
curl https://ancient-rosaline-involabs-1af4e2a8.koyeb.app/api/debug

# Simple test
curl https://ancient-rosaline-involabs-1af4e2a8.koyeb.app/api/simple
```

