# Invo Backend API

This directory contains the Laravel 10 backend for Invo. It powers customer CRUD, server-side PDF generation, usage analytics collection, and the private admin analytics summary used by `/admin` on the frontend.

## What this backend currently does

- Serves health and debug endpoints for local and hosted environments
- Stores and manages customers in PostgreSQL
- Generates invoice PDFs from draft form data using Playwright + Chromium
- Exposes PDF template metadata and PDF utility endpoints
- Receives usage analytics events from the client
- Protects admin analytics summary endpoints with private admin credentials

## Current stack

- Laravel 10
- PHP 8.1+
- PostgreSQL
- Playwright + Chromium for PDF rendering
- Docker for local development

## Project structure

```text
php-backend/
├── app/
│   ├── Http/Controllers/Api/
│   ├── Http/Middleware/
│   ├── Models/
│   └── Services/
├── config/
├── database/migrations/
├── public/
├── routes/api.php
└── tests/
```

## Local development

### Recommended

Use the root Docker stack from the repository root:

```bash
docker compose -f docker-compose.dev.yml up --build
```

The API will be available at `http://localhost:8000`.

### Manual Laravel setup

```bash
cd php-backend
composer install
cp env.example .env
php artisan key:generate
php artisan migrate
php artisan serve --host=0.0.0.0 --port=8000
```

## Important environment variables

### Core app

```env
APP_NAME="Invo Backend"
APP_ENV=local
APP_DEBUG=true
APP_URL=http://localhost:8000
```

### Database

```env
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=invo_db
DB_USERNAME=postgres
DB_PASSWORD=your-password
```

### PDF generation

```env
PDF_GENERATION_TIMEOUT=120000
PDF_STORAGE_PATH=storage/app/public/invoices
```

### Admin analytics login

```env
ADMIN_DASHBOARD_USER=your-admin-username
ADMIN_DASHBOARD_PASSWORD=your-admin-password
```

## Current API surface

The current route list is defined in `routes/api.php`. The important endpoints are:

### Health and diagnostics

- `GET /api/health`
- `GET /api/simple`
- `GET /api/debug`

### Customers

- `GET /api/customers`
- `POST /api/customers`
- `POST /api/customers/simple`
- `GET /api/customers/{customer}`
- `PUT /api/customers/{customer}`
- `DELETE /api/customers/{customer}`

### Company profile

- `GET /api/company/profile`

### PDF generation

- `GET /api/invoices/{invoice}/pdf`
- `POST /api/pdf/invoice`
- `POST /api/pdf/draft`
- `POST /api/pdf/test`
- `GET /api/pdf/download`
- `GET /api/pdf/preview`
- `GET /api/pdf/health`
- `POST /api/pdf/cleanup`
- `GET /api/pdf/templates`
- `GET /api/pdf/template/config`

### Usage analytics

- `POST /api/analytics/ingest`
- `GET /api/admin/analytics/summary`

## Authentication model

There is no full end-user authentication flow implemented for the product-facing invoice tool. The admin analytics summary endpoint uses custom admin middleware with credentials stored in environment variables.

## Related docs

- Deployment/runtime notes: `DEPLOYMENT.md`
- PDF internals and operations: `PDF_GENERATION_SETUP.md`
- Rate limiting rules: `RATE_LIMITING_README.md`

## Notes

- Older docs in this repo may reference a broader backend feature set that is no longer exposed through the active routes.
- If you need the current behavior, trust `routes/api.php`, `composer.json`, and the service/controller implementations over older markdown.
