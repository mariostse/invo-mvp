# Changelog

All notable changes to this repository are documented here. The format is simple dated sections with grouped areas.

## 2026-03-26

### Invoice designer (client)

- **Donate & feedback:** Header links to Stripe donate and Google Forms feedback; desktop uses pill styling; mobile uses compact icon buttons aligned with theme controls.
- **Mobile header:** Responsive layout for title, actions, and theme toggle; **Download PDF** on small screens uses the same validation-aware styling and fixed dimensions as the live-preview download control (ready vs invalid states, hover behavior).
- **Icon colors (dark theme):** Mobile header action icons (donate, feedback, theme) use brand yellow `#edff00` with hover `#d4e600` on dark backgrounds.

### Live preview (`InvoiceLivePreview.tsx`)

- **Toolbar:** Mobile-friendly grid for color, currency, font, and options; reduced clipping; dropdowns use higher stacking and overflow-visible container where appropriate.
- **Options menu:** Dropdown aligns to avoid left/right viewport clipping on narrow screens.
- **Download:** In-panel download hidden on small screens when download is promoted to the page header (desktop keeps in-panel control).

### Color picker (`ColorPicker.tsx`)

- **Viewport:** Dropdown panel shifts horizontally on open/resize so the palette stays within the screen (fixes right-edge clipping on mobile).

### Client analytics (`usageAnalytics.js`)

- **Reliability:** Improved request handling (retries for network/429/5xx), `pagehide` + `sendBeacon` flush where appropriate, and dev-only diagnostics.

### Backend docs (`php-backend/DEPLOYMENT.md`)

- **CORS:** Documented that `CORS_ALLOWED_ORIGINS` must list every SPA origin (including Netlify previews) or ingest fails in the browser.
- **Metrics:** Clarified difference between Koyeb/load-balancer traffic and admin dashboard analytics (`usage_analytics_events`).

---

Older releases: see git history and `docs/archive/` for historical notes.
