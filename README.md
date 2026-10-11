# OBJECTORY STUDIO

A working editorial commerce demonstration: **discover → explore → customize → preview → purchase**. Built with a Next.js storefront, Django REST API and database-backed catalog. Prices, stock, customization options and orders are controlled by Django, with a secure Razorpay test integration boundary.

![Storefront preview](docs/screenshots/hero-desktop.png)

## Implemented

- Responsive animated homepage, collections, story, policies and contact pages.
- Eight editable demonstration products; category/collection/search/price filters, sorting and pagination.
- Product detail, color variants, image zoom, wishlist and stock-aware purchase controls.
- Modular organizer studio with original procedural 3D preview, static-image fallback, data-driven material/finish/size/arrangement and server price validation.
- Saved configurations, configured cart lines, quantity changes, configuration editing, persistent guest cart.
- Session authentication, password recovery boundary, account profile, address book, order history and guest-to-customer reconciliation.
- Checkout form, authoritative totals, atomic stock reservation, immutable order snapshots, idempotency, signed capture verification and webhook replay protection.
- Staff-only Django Admin; catalog/media/stock and supported fulfillment management.
- Backend tests, Playwright shopping/responsive/accessibility tests, CI, environment templates and deployment notes.

**This is demonstration commerce.** Original generated concept photography, prices and inventory are sample data. Payments are disabled by default. Live keys are rejected. No real customer reviews or verified manufacturing claims are invented. Production launch requires the checks listed in [deployment guidance](docs/deployment.md).

## Stack

Next.js 16.4 / React 19.3 / strict TypeScript / Tailwind 4 / GSAP + ScrollTrigger + @gsap/react / Lenis / Three.js + React Three Fiber + Drei / Lucide / TanStack Query / Zustand / React Hook Form + Zod. Django 5.2 LTS / DRF 3.17.2 / Python 3.12 / PostgreSQL 17 (deployment) or SQLite (local convenience).

Instrument Serif and Manrope are self-hosted with Fontsource and `next/font/local`. Dependencies are locked in `frontend/package-lock.json` and `backend/requirements-lock.txt`. The exact versions and rationale are recorded in [decisions](docs/decisions.md).

## Prerequisites

Node.js 22+, npm, Python 3.12+. Docker Desktop is optional for local PostgreSQL. On Windows use PowerShell from the project root. Frontend port 3000 and API port 8000 should be free.

## Installation (PowerShell)

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env.local
Set-Location frontend
npm ci
Set-Location ..
```

If your Windows environment blocks `ensurepip`, use:

```powershell
python -m venv --without-pip .venv
python -m pip --python .venv\Scripts\python.exe install -r backend\requirements.txt
```

The default environment uses a local ignored SQLite database, so no database installation is required to explore the application.

## Database and seed catalog

```powershell
.\.venv\Scripts\python.exe backend\manage.py migrate
.\.venv\Scripts\python.exe backend\manage.py seed_catalog
.\.venv\Scripts\python.exe backend\manage.py collectstatic --noinput
```

Seeding is deterministic and preserves existing product edits and inventory when rerun. No staff password or customer login is seeded. To manage catalog content, create your own staff account:

```powershell
.\.venv\Scripts\python.exe backend\manage.py createsuperuser
```

## Local PostgreSQL (optional)

```powershell
docker compose up -d db
```

Set in `backend/.env`:

```dotenv
DATABASE_URL=postgresql://objectory:objectory_dev@127.0.0.1:5432/objectory
```

Then rerun migration/seed commands. SQLite data does not automatically move into PostgreSQL. Change the demonstration database password if the environment is shared.

## Start the application

Terminal 1, from the project root:

```powershell
.\.venv\Scripts\python.exe backend\manage.py runserver 127.0.0.1:8000
```

Terminal 2:

```powershell
Set-Location frontend
npm run dev
```

Open [the storefront](http://127.0.0.1:3000), [API health](http://127.0.0.1:8000/api/v1/health/), or [Django Admin](http://127.0.0.1:8000/admin/). Use one consistent hostname while browsing so your essential session cookie stays with the same origin.

There is also `scripts/start.ps1`, which migrates/seeds, starts a hidden backend process and runs the storefront in the current terminal. It stops its backend when the frontend exits.

## Environment

| Setting | Purpose |
| --- | --- |
| `API_ORIGIN` (frontend) | Server-only Django URL, default `http://127.0.0.1:8000` |
| `NEXT_PUBLIC_SITE_URL` | Canonical storefront origin |
| `DJANGO_DEBUG`, `DJANGO_SECRET_KEY` | Local/production security |
| `DJANGO_ALLOWED_HOSTS` | Exact backend hosts |
| `DATABASE_URL` | PostgreSQL URL; unset uses local SQLite |
| `CSRF_TRUSTED_ORIGINS` | Exact frontend origins |
| `SITE_URL` | Password reset link origin |
| `PAYMENTS_ENABLED` | Defaults false |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | Your sandbox provider configuration |
| `EMAIL_BACKEND`, `DEFAULT_FROM_EMAIL` | Recovery email delivery; console backend by default |

Secrets never belong in version control. Production startup refuses the development secret and SQLite.

## Verification

From the project root:

```powershell
.\.venv\Scripts\python.exe backend\manage.py check
.\.venv\Scripts\python.exe backend\manage.py makemigrations --check --dry-run
.\.venv\Scripts\python.exe backend\manage.py test commerce
```

From `frontend/`:

```powershell
npm run lint
npm run typecheck
npm run format:check
npm run build
npx playwright install chromium
# Start both applications before running browser tests:
npm run test:e2e
```

To use an existing compatible Chromium installation, set `PLAYWRIGHT_EXECUTABLE_PATH` to its absolute `chrome.exe` path. Browser tests create clearly named sample accounts/messages in the development database; run against a disposable database for repeatable CI. Backend tests use an isolated test database. Webhook tests mock the provider boundary; they do not represent a real connected sandbox payment.

Read [verification](docs/verification.md) for actual executed checks, failures fixed and limits. CI is configured for PostgreSQL but has not been run remotely from this workspace.

## Production build and sandbox setup

```powershell
Set-Location frontend
npm run build
npm run start
```

The Django API must run while building the sitemap and serving catalog pages. Razorpay setup and deployment to Vercel / a managed Python host are documented in [deployment](docs/deployment.md). Enable only test keys, configure the signed webhook and run real sandbox success/failure/replay checks before considering a payment phase complete.

## Visual previews

Screenshots are in `docs/screenshots/`. With both servers running and Chromium installed, run `node scripts/capture-preview.mjs` from the project root. Responsive tests also capture 320, 375, 768, 1024 and 1440px pages.

## Known limitations

PostgreSQL and Docker are not installed on the current development machine, so local database verification uses SQLite. PostgreSQL row-lock concurrency remains an explicit launch gate. Razorpay credentials, mail delivery, managed media, social accounts, monitoring and live deployment are unconfigured. Shipping/tax rules are demonstration estimates. Product images and 3D models are original concepts, not manufacturing-approved assets. Refunds, shipment tracking, newsletter delivery/unsubscribe automation, transactional order email and final legally reviewed policies remain future production work.

See [progress](docs/progress.md), [architecture](docs/architecture.md), [API](docs/api.md), [database](docs/database.md), [design system](docs/design-system.md), and [animation system](docs/animation-system.md).
