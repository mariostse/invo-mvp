# Docker development stack

This document describes the **current** local development setup defined in [`docker-compose.dev.yml`](../docker-compose.dev.yml) at the repository root. Use it to reproduce the same environment on another machine (no Docker Hub images required for this workflow).

## What gets built and run

| Service   | Source | Image / build |
|-----------|--------|----------------|
| **postgres** | N/A | `postgres:15-alpine` (pulled from Docker Hub) |
| **server** | [`php-backend/`](../php-backend) | Built from [`php-backend/Dockerfile.dev`](../php-backend/Dockerfile.dev) (PHP 8.1 + Apache base, Laravel deps, Composer, Node for asset tooling) |
| **client** | [`client/`](../client) | Built from [`client/Dockerfile.dev`](../client/Dockerfile.dev) (`node:22-alpine`, `npm install`) |

**Compose file:** [`docker-compose.dev.yml`](../docker-compose.dev.yml)

**Network:** All services share the default compose network `invo-mvp-dev-network`.

**Volumes (named):**

- `postgres_data` — database files
- `php_vendor`, `php_storage`, `php_bootstrap_cache` — Laravel `vendor`, `storage`, `bootstrap/cache` (persist across restarts; bind mount for code still applies)
- `client_node_modules` — frontend `node_modules`

**Bind mounts (live code on host):**

- `./php-backend` → `/var/www/html` in **server**
- `./client` → `/app` in **client**

Hot reload: React uses polling env vars in compose; editing files on the host updates the running dev servers inside the containers.

## Ports (host)

| Port | Service   | Use |
|------|-----------|-----|
| 3000 | client    | React app (`http://localhost:3000`) |
| 8000 | server    | Laravel API mapped from container port 80 (`http://localhost:8000`) |
| 5432 | postgres  | PostgreSQL (`invo_db`, user `postgres`, password `password` — dev only) |

## Startup order

1. **postgres** becomes healthy (`pg_isready`).
2. **server** starts: copies `env.example` → `.env` if missing, `php artisan key:generate`, then `php -S 0.0.0.0:80 -t public`.
3. **client** starts after **server** healthcheck passes (`/api/health`), then runs `npm start`.

## Known limitations of the current compose file

- **Mail:** `MAIL_HOST` is set to `mailpit`, but there is **no `mailpit` service** in this compose file. Outbound SMTP from Laravel in dev may fail until you add Mailpit (or another SMTP sink) or change mail settings in `.env`.
- **Database schema:** Postgres mounts `./server/migrations` into `docker-entrypoint-initdb.d`. That folder may be missing or empty in a fresh clone; PostgreSQL init scripts are typically `.sql`/`.sh`, not Laravel PHP migrations. If the API errors on missing tables, run migrations manually once the **server** container is up (see [Troubleshooting](#troubleshooting)).

---

## Instructions for the other PC

Copy the block below or follow the numbered steps.

### Prerequisites

1. Install **Git**: [https://git-scm.com/downloads](https://git-scm.com/downloads)
2. Install **Docker Desktop** (Windows/Mac) or **Docker Engine + Docker Compose plugin** (Linux). Ensure `docker compose` works (Compose V2).

### Steps

1. **Clone the repository** (replace the URL with your fork or the canonical repo):

   ```bash
   git clone https://github.com/mariostse/invo-mvp.git
   cd invo-mvp
   ```

   For a private repo, use SSH or authenticate when prompted.

2. **Stay on `main`** (or the branch you use for dev):

   ```bash
   git checkout main
   git pull
   ```

3. **Start the stack** from the **repository root** (the folder that contains `docker-compose.dev.yml`):

   ```bash
   docker compose -f docker-compose.dev.yml up --build
   ```

   First run can take several minutes (image pulls, `npm install`, Composer, etc.).

4. **Open the app**

   - Frontend: [http://localhost:3000](http://localhost:3000)
   - API health: [http://localhost:8000/api/health](http://localhost:8000/api/health)

5. **Stop the stack** (in the terminal where compose is running: `Ctrl+C`), then optionally remove containers:

   ```bash
   docker compose -f docker-compose.dev.yml down
   ```

   To also delete database and named volumes (full reset):

   ```bash
   docker compose -f docker-compose.dev.yml down -v
   ```

### After pulling new changes

```bash
git pull
docker compose -f docker-compose.dev.yml up --build
```

Use `--build` when `Dockerfile.dev` files or dependencies change.

---

## Troubleshooting

### Tables missing / 500 on API

With the server container running:

```bash
docker compose -f docker-compose.dev.yml exec server php artisan migrate --no-interaction
```

If `.env` inside the container is wrong, ensure it matches compose `DB_*` variables (host `postgres`, database `invo_db`, etc.).

### Port already in use

Stop whatever is using `3000`, `8000`, or `5432`, or temporarily change the `ports:` mappings in `docker-compose.dev.yml` (not committed unless you intend to).

### Windows path / line endings

If bind mounts behave oddly, ensure the project lives on a path Docker Desktop can share (WSL2 or file sharing settings on Mac/Windows).

---

## Production vs dev

- **This file** is only for **local development** via `docker-compose.dev.yml`.
- Production-style images use the root [`Dockerfile`](../Dockerfile) and separate deploy docs (e.g. `KOYEB_DEPLOYMENT_GUIDE.md`, `php-backend/DEPLOYMENT.md`).
