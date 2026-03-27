# Frontend UI and Architecture Notes

This document describes the current frontend structure for the Invo client and replaces older notes about a broader component system that no longer matches the repo.

## Current app shape

The frontend is a React 18 single-page app in `client/`. The two active browser routes are:

- `/` for the invoice designer
- `/admin` for the private analytics dashboard

The app is configured in `client/src/App.js`.

## Frontend stack

- React 18
- React Router
- TanStack Query
- Tailwind CSS
- MUI and Emotion
- `motion` for animations
- Lucide React icons

## High-level structure

```text
client/src/
├── analytics/              # client-side usage tracking
├── common/                 # shared utils, constants, helpers
├── components/             # reusable UI and invoice-building components
├── contexts/               # app-wide providers
├── docs/                   # frontend documentation
├── hooks/                  # frontend hooks
├── pages/                  # route-level screens
└── utils/                  # focused helper modules
```

## Key route-level pages

### Invoice designer

Primary file:

- `client/src/pages/InvoiceDesigner.js`

Responsibilities:

- invoice form state
- validation
- live preview
- template selection
- PDF request submission
- usage analytics events for page views, heartbeats, and PDF attempts

**Left column panels:** Business, Client, Invoice details, Payment details, and Line items sections use accordion state (`showBusinessInfo`, `showClientInfo`, etc.). They **default to collapsed** on first load so the layout starts compact; expanding is unchanged.

### Admin dashboard

Primary file:

- `client/src/pages/AdminDashboard.js`

Responsibilities:

- private login modal
- admin analytics summary loading
- stats cards and heatmap display
- session-based client credential storage

## Shared state and providers

`client/src/App.js` wires together the main providers:

- `QueryClientProvider`
- `ThemeProvider`
- `CompanyProvider`
- `CurrencyProvider`
- `CurrencySyncProvider`
- `InvoiceProvider`

These providers supply the invoice builder, styling, and company/currency state used throughout the app.

## UI patterns used in the current app

- Form-first workflow with live preview beside the editor
- Utility-driven styling with Tailwind classes
- Selective use of MUI where richer controls are needed
- Context-based shared state rather than a global Redux-style store
- Route-level isolation: `/admin` is intentionally not linked from the public invoice tool

## Validation and form behavior

Validation is largely handled in:

- `client/src/pages/InvoiceDesigner.js`
- `client/src/common/utils/validation.ts`

Important UX characteristics:

- validation runs before PDF generation
- field-level and grouped invoice checks prevent invalid downloads
- the PDF flow uses the current client form state rather than a separate saved draft model

## Analytics integration

Client analytics live in:

- `client/src/analytics/usageAnalytics.js`

The frontend records:

- page views
- session heartbeats
- PDF attempts

The backend records PDF success/failure outcomes and aggregates them for the admin dashboard.

## Notes for future documentation

- Older docs in this repo mention a larger feature-based frontend structure, broad dashboard/reporting pages, or testing infrastructure that is not currently present in the active app.
- Archived historical frontend notes now live under `docs/archive/`.
