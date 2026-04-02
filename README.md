# Invo MVP

Invo is a browser-based invoice design and PDF generation tool. The current app is a React frontend backed by a Laravel API, with PostgreSQL for persistence and Playwright/Chromium for server-side PDF generation.

## Product overview

- Build and preview invoices in the browser
- Generate styled PDFs from the current form state
- Manage customers through the API
- Track product usage and PDF outcomes for the private admin dashboard
- Run locally with Docker, or deploy the frontend to Netlify and the API to Koyeb

## Current stack

- Frontend: React 18 in `client/`
- Backend: Laravel 10 in `php-backend/`
- Database: PostgreSQL
- PDF engine: Playwright + Chromium
- Production hosting: Netlify (`https://involab.co`) + Koyeb API

## Local development

### Recommended workflow

Run the full development stack with Docker:

```bash
docker compose -f docker-compose.dev.yml up --build
```

This starts:

- React development server on `http://localhost:3000`
- Laravel API on `http://localhost:8000`
- PostgreSQL on `localhost:5432`

Stop everything:

```bash
docker compose -f docker-compose.dev.yml down
```

**Full Docker dev reference and handoff steps for another machine:** [docs/DOCKER_DEV.md](docs/DOCKER_DEV.md).

### Key local URLs

- App: `http://localhost:3000`
- Admin analytics: `http://localhost:3000/admin`
- API health: `http://localhost:8000/api/health`
- Database: `localhost:5432`

## Production URLs

- Frontend: `https://involab.co`
- Admin analytics: `https://involab.co/admin`
- API base URL: configured via `REACT_APP_API_URL` in `netlify.toml`

## Repository layout

```text
invo-mvp/
├── client/                  # React app
├── php-backend/             # Laravel API
├── docker-compose.dev.yml   # Local dev stack
├── netlify.toml             # Frontend deploy config
└── docs/archive/            # Retired and historical docs
```

## Documentation map

### Current docs

- **Change log:** `CHANGELOG.md` (notable UI, client, and ops doc updates)
- **Docker dev stack (build, ports, second PC):** `docs/DOCKER_DEV.md`
- Backend overview: `php-backend/README.md`
- Backend deployment/runtime: `php-backend/DEPLOYMENT.md`
- PDF generation internals: `php-backend/PDF_GENERATION_SETUP.md`
- API rate limiting: `php-backend/RATE_LIMITING_README.md`
- Production deploy guide: `KOYEB_DEPLOYMENT_GUIDE.md`
- Netlify/Koyeb verification checklist: `NETLIFY_KOYEB_CONNECTION_CHECKLIST.md`
- Frontend UI and architecture notes: `client/src/docs/UI_UX_SYSTEM_README.md`

### Reference docs

- Docker testing/reference: `DOCKER_TESTING_GUIDE.md`
- Docker transfer/reference: `DOCKER_TRANSFER_GUIDE.md`
- Docker registry/reference: `DOCKER_REGISTRY_SYNC_README.md`
- Docker sync methods/reference: `DOCKER_SYNC_METHODS_GUIDE.md`

### Archived docs

- Archive index: `docs/archive/README.md`
- Older deployment notes, one-off troubleshooting writeups, and historical summaries live under `docs/archive/`.

## Notes

- The active backend is `php-backend`; older references to the legacy `server/` Node backend should be treated as historical unless explicitly archived.
- The admin analytics page is private and not linked from the public invoice designer UI.
