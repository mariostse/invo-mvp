# Netlify + Koyeb Connection Checklist

Use this as the short production verification list after deploying the frontend and backend.

## Frontend

- `netlify.toml` points `REACT_APP_API_URL` at the live Koyeb API
- Netlify has deployed the latest frontend build
- `https://involab.co` loads successfully
- `https://involab.co/admin` loads the private analytics login page

## Backend

- Koyeb service builds from `php-backend/Dockerfile.koyeb`
- The service listens on port `8000`
- `APP_KEY` is set
- Database credentials are set
- `ADMIN_DASHBOARD_USER` and `ADMIN_DASHBOARD_PASSWORD` are set
- `CORS_ALLOWED_ORIGINS` includes `https://involab.co,http://localhost:3000`

## Verification commands

### Health endpoint

```bash
curl https://<your-koyeb-app>.koyeb.app/api/health
```

### Simple endpoint

```bash
curl https://<your-koyeb-app>.koyeb.app/api/simple
```

### CORS preflight

```bash
curl -H "Origin: https://involab.co" \
  -H "Access-Control-Request-Method: GET" \
  -X OPTIONS \
  https://<your-koyeb-app>.koyeb.app/api/health
```

## Browser checks

- Invoice designer loads on `https://involab.co`
- PDF generation succeeds from the live frontend
- Admin analytics login works on `https://involab.co/admin`
- No unexpected CORS or network errors appear in the browser console

## If something fails

- Check Koyeb runtime logs first
- Confirm the Netlify build is using the expected `REACT_APP_API_URL`
- Confirm the Koyeb service has the right env vars after the latest deploy
- Re-run the health check before debugging frontend behavior

## Related docs

- Full deployment guide: `KOYEB_DEPLOYMENT_GUIDE.md`
- Backend deployment/runtime notes: `php-backend/DEPLOYMENT.md`
