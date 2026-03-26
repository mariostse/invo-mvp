# Koyeb Backend Deployment Guide

This guide documents the current production deployment shape for Invo:

- Frontend hosted on Netlify, publicly available at `https://involab.co`
- Laravel API hosted on Koyeb
- PostgreSQL used by the Koyeb-hosted API

## Overview

The frontend reads its API base URL from `REACT_APP_API_URL` in `netlify.toml`. The backend should be deployed from `php-backend/Dockerfile.koyeb` and expose the Laravel API on port `8000`.

## 1. Prepare the backend service

In Koyeb, configure the service to:

- Build from this repository
- Use Docker as the builder
- Use `php-backend/Dockerfile.koyeb`
- Expose port `8000`
- Run health checks against `/api/health`

## 2. Required Koyeb environment variables

Use placeholders and Koyeb-provided database credentials. Do not commit live values to markdown.

```env
APP_NAME=Invo Backend
APP_ENV=production
APP_DEBUG=false
APP_URL=https://<your-koyeb-app>.koyeb.app

APP_KEY=base64:<generated-laravel-key>

DB_CONNECTION=pgsql
DB_HOST=<koyeb-postgres-host>
DB_PORT=5432
DB_DATABASE=<koyeb-postgres-database>
DB_USERNAME=<koyeb-postgres-username>
DB_PASSWORD=<koyeb-postgres-password>

CORS_ALLOWED_ORIGINS=https://involab.co,http://localhost:3000

JWT_SECRET=<random-jwt-secret>
JWT_TTL=60
JWT_REFRESH_TTL=20160

PORT=8000
CACHE_DRIVER=file
SESSION_DRIVER=file
SESSION_LIFETIME=120
QUEUE_CONNECTION=sync
LOG_CHANNEL=stack
LOG_LEVEL=error

ADMIN_DASHBOARD_USER=<private-admin-username>
ADMIN_DASHBOARD_PASSWORD=<private-admin-password>
```

## 3. Generate secure values locally

### Laravel APP_KEY

```bash
cd php-backend
php artisan key:generate --show
```

### JWT secret

Generate a long random string with your password manager or shell tooling. Keep it outside the repository.

## 4. Frontend configuration

In `netlify.toml`, `REACT_APP_API_URL` should point to the live Koyeb backend URL.

Production expectations:

- Public site: `https://involab.co`
- Admin analytics page: `https://involab.co/admin`
- API base: `https://<your-koyeb-app>.koyeb.app`

## 5. Deploy flow

1. Push the repo changes you want deployed.
2. Redeploy the Koyeb backend.
3. Trigger a Netlify deploy if `REACT_APP_API_URL` changed or frontend code changed.
4. Verify the health endpoint and frontend/API connectivity.

## 6. Verification

### Backend health

```bash
curl https://<your-koyeb-app>.koyeb.app/api/health
```

Expected shape:

```json
{
  "status": "healthy",
  "database": "connected"
}
```

### CORS preflight

```bash
curl -H "Origin: https://involab.co" \
  -H "Access-Control-Request-Method: GET" \
  -X OPTIONS \
  https://<your-koyeb-app>.koyeb.app/api/health
```

### Admin analytics login

Open `https://involab.co/admin` and sign in with `ADMIN_DASHBOARD_USER` / `ADMIN_DASHBOARD_PASSWORD`.

## 7. Troubleshooting

### Backend does not start

- Check Koyeb build and runtime logs
- Verify `APP_KEY` and all DB variables are set
- Confirm the app is listening on `PORT=8000`

### Browser shows CORS errors

- Verify `CORS_ALLOWED_ORIGINS` includes `https://involab.co`
- Remove trailing slashes from origin values
- Redeploy the API after env changes

### Admin page login fails

- Confirm `ADMIN_DASHBOARD_USER` and `ADMIN_DASHBOARD_PASSWORD` are set in Koyeb
- Redeploy the API after changing those values
- Make sure the frontend is talking to the expected Koyeb API URL

## Related docs

- Quick verification: `NETLIFY_KOYEB_CONNECTION_CHECKLIST.md`
- Backend runtime details: `php-backend/DEPLOYMENT.md`
- PDF internals: `php-backend/PDF_GENERATION_SETUP.md`
