# Railway Deployment Guide

## 🚂 Deploying Invo Backend to Railway

### Prerequisites
- GitHub repository with your code
- Railway account (free trial available)
- Netlify frontend URL (for CORS configuration)

### Step 1: Prepare Repository
1. **Commit all changes** to your GitHub repository
2. **Ensure these files are present**:
   - `Dockerfile` (production version)
   - `railway.json` (Railway configuration)
   - `railway.env.example` (environment variables template)

### Step 2: Deploy to Railway
1. **Go to [Railway.app](https://railway.app)**
2. **Sign in** with GitHub
3. **Click "New Project"**
4. **Select "Deploy from GitHub repo"**
5. **Choose your repository**
6. **Select the `php-backend` folder** as the root directory

### Step 3: Configure Environment Variables
In Railway dashboard, go to **Variables** tab and add:

```bash
# App Configuration
APP_NAME=Invo Backend
APP_ENV=production
APP_DEBUG=false
APP_URL=https://your-app-name.railway.app

# Database (Railway will auto-provide these)
DB_CONNECTION=pgsql
DB_HOST=${{Postgres.PGHOST}}
DB_PORT=${{Postgres.PGPORT}}
DB_DATABASE=${{Postgres.PGDATABASE}}
DB_USERNAME=${{Postgres.PGUSER}}
DB_PASSWORD=${{Postgres.PGPASSWORD}}

# CORS (Update with your Netlify URL)
CORS_ALLOWED_ORIGINS=https://your-netlify-app.netlify.app

# JWT (Generate a secure secret)
JWT_SECRET=your-secure-jwt-secret-here
JWT_TTL=60
JWT_REFRESH_TTL=20160

# PDF Generation
PDF_GENERATION_TIMEOUT=120000
```

### Step 4: Add Database
1. **In Railway dashboard**, click **"+ New"**
2. **Select "Database" → "PostgreSQL"**
3. **Railway will automatically connect** it to your app
4. **Database variables will be auto-injected**

### Step 5: Generate App Key
After deployment, run this command in Railway's console:
```bash
php artisan key:generate
```

### Step 6: Run Migrations
In Railway's console:
```bash
php artisan migrate --force
```

### Step 7: Update Netlify Frontend
In your Netlify dashboard, add environment variable:
```bash
REACT_APP_API_URL=https://your-app-name.railway.app/api
```

### Step 8: Test Deployment
1. **Health check**: `https://your-app-name.railway.app/api/health`
2. **PDF generation**: Test with your frontend
3. **Rate limiting**: Verify it's working

## 🔧 Railway-Specific Features

### Automatic Deployments
- **Every push** to main branch triggers deployment
- **Preview deployments** for pull requests
- **Rollback** capability if issues occur

### Monitoring
- **Real-time logs** in Railway dashboard
- **Performance metrics** and usage tracking
- **Error tracking** and debugging tools

### Scaling
- **Auto-scaling** based on traffic
- **Resource monitoring** and alerts
- **Cost tracking** in dashboard

## 🛡️ Security Considerations

### Environment Variables
- ✅ **Never commit** `.env` files
- ✅ **Use Railway's** secure variable storage
- ✅ **Rotate secrets** regularly

### CORS Configuration
- ✅ **Restrict origins** to your Netlify domain
- ✅ **Use HTTPS** in production
- ✅ **Test** cross-origin requests

### Rate Limiting
- ✅ **Already implemented** (10 PDF/minute per IP)
- ✅ **Monitor usage** in Railway dashboard
- ✅ **Adjust limits** if needed

## 📊 Cost Management

### Railway Pricing
- **Trial**: $5 credit for 30 days
- **Hobby**: $5/month with $5 usage credit
- **Pro**: $20/month with $20 usage credit

### Usage Optimization
- **Monitor** PDF generation costs
- **Implement** caching where possible
- **Use** Railway's built-in monitoring

### Expected Costs
- **Light usage** (100-500 PDFs/month): ~$0.01-0.15
- **Medium usage** (1,000-5,000 PDFs/month): ~$0.10-1.50
- **Heavy usage** (10,000+ PDFs/month): ~$1.00-3.00

## 🚨 Troubleshooting

### Common Issues

**1. Build Failures**
- Check Dockerfile syntax
- Verify all dependencies are listed
- Check Railway build logs

**2. Database Connection**
- Ensure PostgreSQL service is running
- Check database environment variables
- Verify migrations ran successfully

**3. PDF Generation Issues**
- Check Playwright installation
- Verify Chrome dependencies
- Monitor memory usage

**4. CORS Errors**
- Update `CORS_ALLOWED_ORIGINS` with correct Netlify URL
- Check frontend API calls
- Verify HTTPS configuration

### Getting Help
- **Railway Docs**: [docs.railway.app](https://docs.railway.app)
- **Railway Discord**: Community support
- **Railway Support**: Direct help for paid plans

## ✅ Post-Deployment Checklist

- [ ] App is accessible via Railway URL
- [ ] Database migrations completed
- [ ] Health check endpoint working
- [ ] PDF generation functional
- [ ] Rate limiting active
- [ ] CORS configured correctly
- [ ] Frontend connected to backend
- [ ] Monitoring set up
- [ ] Error tracking configured
- [ ] Backup strategy in place

## 🔄 Next Steps

1. **Monitor** usage and performance
2. **Set up** error alerts
3. **Configure** custom domain (optional)
4. **Implement** additional features
5. **Scale** as needed

Your Invo backend is now ready for production! 🚀
