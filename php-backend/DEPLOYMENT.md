# Backend Deployment Guide

This guide covers the current Laravel backend deployment expectations for Invo.

## Runtime requirements

- PHP 8.1+
- PostgreSQL
- Node.js and Playwright dependencies available in the runtime image
- Writable Laravel `storage/` and `bootstrap/cache/` directories

## Recommended production shape

- Frontend served separately from Netlify
- Backend served from Koyeb using `Dockerfile.koyeb`
- Public frontend origin: `https://involab.co`
- API exposed on port `8000`

## Environment variables

Use platform environment variables or a production `.env`. Keep secrets out of tracked markdown.

```env
APP_NAME=Invo Backend
APP_ENV=production
APP_DEBUG=false
APP_URL=https://<your-koyeb-app>.koyeb.app
APP_KEY=base64:<generated-laravel-key>

DB_CONNECTION=pgsql
DB_HOST=<postgres-host>
DB_PORT=5432
DB_DATABASE=<postgres-db>
DB_USERNAME=<postgres-user>
DB_PASSWORD=<postgres-password>

CORS_ALLOWED_ORIGINS=https://involab.co,http://localhost:3000

JWT_SECRET=<random-jwt-secret>
JWT_TTL=60
JWT_REFRESH_TTL=20160

PDF_GENERATION_TIMEOUT=120000
PDF_STORAGE_PATH=storage/app/public/invoices

ADMIN_DASHBOARD_USER=<private-admin-username>
ADMIN_DASHBOARD_PASSWORD=<private-admin-password>

PORT=8000
CACHE_DRIVER=file
SESSION_DRIVER=file
SESSION_LIFETIME=120
QUEUE_CONNECTION=sync
LOG_CHANNEL=stack
LOG_LEVEL=error
```

## Deployment steps

### 1. Build and release

- Build the Docker image with `php-backend/Dockerfile.koyeb`
- Make sure the container listens on `PORT=8000`
- Make sure the image includes the Playwright/Chromium dependencies needed by `PlaywrightPdfService`

### 2. Initialize Laravel

Run these once the environment is configured:

```bash
php artisan migrate --force
php artisan storage:link
```

If you change config-related env vars after deployment, clear cached config if needed:

```bash
php artisan config:clear
```

### 3. Validate the runtime

```bash
curl https://<your-koyeb-app>.koyeb.app/api/health
curl https://<your-koyeb-app>.koyeb.app/api/pdf/health
```

## Operational notes

### PDF generation

- PDFs are generated server-side with Playwright
- The runtime must have a usable Chromium install
- File output is stored under Laravel storage and served via the PDF download endpoint

### Admin analytics

- The private analytics summary endpoint is protected with `ADMIN_DASHBOARD_USER` / `ADMIN_DASHBOARD_PASSWORD`
- The frontend admin page is `https://involab.co/admin`
- Login failures usually mean wrong env vars, wrong API URL, or a missing redeploy after changing env values

### CORS

At minimum, `CORS_ALLOWED_ORIGINS` should include:

- `https://involab.co`
- `http://localhost:3000`

Also add **every** origin where the SPA runs, comma-separated:

- Netlify **preview** URLs (e.g. `https://deploy-preview-123--your-site.netlify.app`) if you test previews against the production API
- `https://your-app.netlify.app` if that differs from the custom domain

If the browser origin is missing, `POST /api/analytics/ingest` **fails in the browser** (CORS), events never reach the database, and the admin dashboard will under-count versus Koyeb.

### Product analytics vs Koyeb metrics

These are **not** the same:

| Koyeb / load balancer | Admin dashboard (`usage_analytics_events`) |
|----------------------|---------------------------------------------|
| Every HTTP request (health, PDF, PDF download, admin, OPTIONS, etc.) | Only rows written by `POST /api/analytics/ingest` and PDF outcomes in `PdfController` |
| Often higher in 24h | Counts **page_view**, **heartbeat**, **pdf_attempt** (client), **pdf_success** / **pdf_failure** (server when `analytics` is sent) |

Ensure the Netlify build uses **`REACT_APP_API_URL`** pointing at your Koyeb API URL (see `client/netlify.toml` `context.*.environment`). After changing env on Koyeb, redeploy and run `php artisan config:clear` if config is cached.

## Troubleshooting

### Health check fails

- Verify database credentials
- Verify Laravel can write to storage/cache directories
- Check Koyeb logs for boot-time errors

### PDF generation fails

- Confirm Playwright and Chromium are installed in the runtime image
- Check `storage/logs/laravel.log`
- Verify the PDF health endpoint and template endpoints respond

### Admin page cannot log in

- Verify `ADMIN_DASHBOARD_USER` and `ADMIN_DASHBOARD_PASSWORD`
- Redeploy the API after changing env vars
- Confirm the frontend is pointing to the intended API base URL

## Related docs

- Production deploy flow: `../KOYEB_DEPLOYMENT_GUIDE.md`
- Quick validation checklist: `../NETLIFY_KOYEB_CONNECTION_CHECKLIST.md`
- PDF internals: `PDF_GENERATION_SETUP.md`
