# PDF Generation Setup

This document explains the current PDF generation flow in Invo and replaces older split notes about browser pooling, diagnostic logging, and PDF request flow.

## Overview

The frontend sends draft invoice data to the Laravel API. The backend uses `App\Services\PlaywrightPdfService` to build HTML and render a PDF through Playwright + Chromium.

## End-to-end flow

### 1. Frontend request

The React invoice designer sends a `POST /api/pdf/draft` request with:

- `invoice_data`
- `company_data`
- `customization`
- `template`
- `analytics` context for PDF outcome tracking

After the API responds with a `pdf_path`, the frontend downloads the file through `GET /api/pdf/download`.

### 2. Controller entry points

The main API controller is:

- `php-backend/app/Http/Controllers/Api/PdfController.php`

Important endpoints:

- `POST /api/pdf/invoice`
- `POST /api/pdf/draft`
- `POST /api/pdf/test`
- `GET /api/pdf/download`
- `GET /api/pdf/preview`
- `GET /api/pdf/health`
- `POST /api/pdf/cleanup`
- `GET /api/pdf/templates`
- `GET /api/pdf/template/config`

### 3. Service layer

The core service is:

- `php-backend/app/Services/PlaywrightPdfService.php`

Its responsibilities are:

- validate input
- build invoice HTML
- launch Playwright/Chromium
- render the PDF
- write the result to storage
- log success/failure and timing information

## Runtime requirements

### Local Docker

The local `server` container in `docker-compose.dev.yml` is the recommended environment for development. It includes:

- PHP/Laravel runtime
- Node.js
- Playwright package install
- Chromium browser install

Local URLs:

- API: `http://localhost:8000`
- PDF health: `http://localhost:8000/api/pdf/health`

### Production

The production image must support:

- Node.js
- Playwright
- Chromium and its required system libraries
- writable Laravel storage

## Environment variables

Key PDF-related env vars:

```env
PDF_GENERATION_TIMEOUT=120000
PDF_STORAGE_PATH=storage/app/public/invoices
```

## Diagnostics and logging

Look for PDF-related entries in:

- `php-backend/storage/logs/laravel.log`
- container/runtime logs

Typical useful messages include:

- start of Playwright PDF generation
- completion with duration
- failure with error details

## Browser lifecycle and cleanup

The backend exposes a cleanup endpoint:

- `POST /api/pdf/cleanup`

This is useful when diagnosing long-lived browser processes or stale Playwright instances.

## Testing

### API smoke test

```bash
curl -X POST http://localhost:8000/api/pdf/test \
  -H "Content-Type: application/json" \
  -d "{}"
```

### Health check

```bash
curl http://localhost:8000/api/pdf/health
```

### Full local flow

1. Start the Docker dev stack
2. Open `http://localhost:3000`
3. Complete enough invoice fields to pass validation
4. Trigger PDF download
5. Verify the API call to `/api/pdf/draft` succeeds and `/api/pdf/download` returns a file

## Troubleshooting

### Chromium or Playwright errors

- Confirm the runtime image installs Playwright and Chromium
- Rebuild the Docker image if local dependencies changed

### Missing output file

- Check `PDF_STORAGE_PATH`
- Check Laravel storage permissions
- Verify the storage symlink if you rely on public storage URLs

### Slow or failed generation

- Inspect Laravel and container logs for timeout or browser-launch issues
- Test `/api/pdf/health`
- Reduce complexity of the generated content while debugging

## Related docs

- Backend deployment/runtime: `DEPLOYMENT.md`
- Archived historical notes: `../docs/archive/`
