# OBJECTORY STUDIO

[![Next.js](https://img.shields.io/badge/Next.js-16.4.0-20211F?style=flat-square&logo=nextdotjs&logoColor=white)](frontend/package.json)
[![React](https://img.shields.io/badge/React-19.3.0-20211F?style=flat-square&logo=react&logoColor=61DAFB)](frontend/package.json)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9.3-3178C6?style=flat-square&logo=typescript&logoColor=white)](frontend/tsconfig.json)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3.3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](frontend/package.json)
[![Django](https://img.shields.io/badge/Django-5.2_LTS-444A39?style=flat-square&logo=django&logoColor=white)](backend/requirements.txt)
[![DRF](https://img.shields.io/badge/DRF-3.17.2-73785C?style=flat-square)](backend/requirements.txt)
[![Database](https://img.shields.io/badge/Database-PostgreSQL_17_%7C_SQLite-444A39?style=flat-square&logo=postgresql&logoColor=white)](docker-compose.yml)

A full-stack editorial commerce demonstration structured around **discover → explore → customize → preview → purchase**. Built with a **Next.js App Router** storefront and a **Django REST Framework** backend where Django serves as the single source of truth for catalog data, customization validation, inventory reservations, pricing, and orders, paired with a secure **Razorpay test-mode integration boundary**.

![OBJECTORY STUDIO Storefront Preview](docs/screenshots/storefront-preview.jpg)

*Editorial storefront hero featuring the **Modular Desk Organizer** from The Workspace Edit — warm ivory (`#F8F6F1`), deep olive (`#444A39`), Instrument Serif display headings, and Manrope body typography.*

> **Demonstration commerce notice:** Original generated concept photography, prices, and inventory are sample data. Payments are disabled by default (`PAYMENTS_ENABLED=false`), and live payment keys are explicitly rejected. No real customer reviews or verified manufacturing claims are fabricated. Production launch requires completing the launch gates in [docs/deployment.md](docs/deployment.md).

---

## Table of Contents

- [Key Features](#key-features)
- [Visual Previews](#visual-previews)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [Verification and Testing](#verification-and-testing)
- [Production Build and Deployment](#production-build-and-deployment)
- [Troubleshooting](#troubleshooting)
- [Known Limitations](#known-limitations)
- [Documentation Index](#documentation-index)

---

## Key Features

### Editorial Storefront & Motion
- Responsive homepage, collections (`/collections`), brand story (`/story`), policies (`/policies/[slug]`), and contact (`/contact`) pages styled in the brand's warm ivory and olive system.
- Coordinated **GSAP + ScrollTrigger** entrances, inset image reveals, scoped card hover micro-interactions, and interactive organizer chapters (`ProductStory`), synchronized with **Lenis** smooth scrolling on fine-pointer desktop viewports (`>= 1024px`).
- Live `prefers-reduced-motion` and touch fallbacks, aspect-ratio reservation, and native `<dialog>` focus containment to keep CLS below `0.001`.

### Database-Backed Catalog & Discovery
- **8 seeded editable demonstration products** across 4 categories (`Desk Essentials`, `Everyday Carry`, `Personalized Objects`, `Curated Sets`) and `The Workspace Edit` collection.
- Server-backed full-text/keyword search (`q`), category, collection, min/max price filtering, sorting (`price`, `-price`, `newest`, `name`), and pagination (12 items/page).
- Product detail pages (`/products/[slug]`) with color variant swatches, native zoom dialog gallery, wishlist toggles, and stock-aware purchase controls.

### Modular Organizer Studio & 3D Preview
- Interactive configurator (`/studio/[slug]`) powered by backend `CustomizationOption` and `CustomizationValue` definitions (`material`, `finish`, `size`, `arrangement`).
- Original procedural **Three.js / React Three Fiber** 3D concept preview (`organizer-scene.tsx`) rendered on demand with a static concept-photo fallback and clear concept disclaimers.
- Real-time server price validation (`/api/v1/configurations/validate/`) enforcing valid option combinations (for example, rejecting `walnut` + `brushed`), saved user designs, and in-bag configuration editing.

### Persistent Cart, Accounts & Reconciliation
- Session-backed guest cart, wishlist, and saved configurations using HttpOnly Django session cookies and CSRF protection.
- Customer registration, login, logout, single-use password reset boundary (`/account/reset`), profile updates, Indian address book, and order history.
- Atomic guest-to-customer reconciliation on login (`merge_cart`) that merges cart lines, wishlists, saved configurations, and guest orders within stock and per-line quantity (`1–10`) bounds.

### Authoritative Checkout, Payments & Staff Admin
- Authoritative decimal totals (`Decimal` on backend, integer paise for Razorpay) with free shipping at `>= ₹3,000` (otherwise `₹150.00` demo shipping).
- Atomic row-level stock reservation (`20`-minute pending window, releasable via `release_reservations`), immutable `OrderItem` snapshots, and client-generated `idempotency_key` deduplication.
- Signed Razorpay payment capture verification (`/api/v1/payments/verify/`) and raw-body HMAC webhook replay protection (`/api/v1/payments/webhook/`) backed by unique `PaymentEvent` IDs.
- Staff-only Django Admin (`/admin/`) for catalog, media, inventory, customer inquiries, and fulfillment management while keeping payment records and order snapshots read-only.

---

## Visual Previews

| Storefront Catalog (`/shop`) | Customization Studio (`/studio/modular-desk-organizer`) |
| --- | --- |
| ![Catalog and filters preview](docs/screenshots/shop-desktop.png) | ![Modular organizer studio concept photo mode](docs/screenshots/studio-desktop.png) |

| Procedural 3D Concept View | Organizer Story Chapters |
| --- | --- |
| ![Interactive 3D organizer preview](docs/screenshots/studio-3d.png) | ![Scroll-linked organizer story chapters](docs/screenshots/organizer-story-desktop.png) |

<details>
<summary>View mobile storefront preview and responsive capture details</summary>

![OBJECTORY STUDIO Mobile Hero Preview](docs/screenshots/hero-mobile.png)

All generated preview screenshots live under `docs/screenshots/`, including responsive captures at `320px`, `375px`, `768px`, `1024px`, and `1440px` (`home-*.png`). With both servers running and Chromium available, regenerate automated captures with:

```powershell
node scripts/capture-preview.mjs
```

</details>

---

## Tech Stack

| Layer | Technologies & Versions |
| --- | --- |
| **Frontend** | Next.js `16.4.0` (App Router, Webpack build/dev), React `19.3.0`, TypeScript `5.9.3` (strict), Tailwind CSS `4.3.3` |
| **State & Forms** | TanStack Query `5.104.1`, Zustand `5.0.15`, React Hook Form `7.89.0`, Zod `4.6.5` |
| **Motion & 3D** | GSAP `3.15.0` + `@gsap/react` `2.1.2`, Lenis `1.3.26`, Three.js `0.186.1`, `@react-three/fiber` `9.8.1`, `@react-three/drei` `10.7.9` |
| **Typography & UI** | Self-hosted `@fontsource/instrument-serif` & `@fontsource/manrope` (`SIL OFL 1.1`), Lucide React `1.55.0` |
| **Backend** | Python `3.12+`, Django `5.2.18` (5.2 LTS), Django REST Framework `3.17.2`, WhiteNoise `6.12.0`, Pillow `12.3.0` |
| **Database** | PostgreSQL `17` (Docker Compose / Production) or SQLite (local convenience mode) |
| **Testing & Audits** | Django `TestCase`, Playwright `1.64.0`, `@axe-core/playwright` `4.13.0`, Lighthouse `13.5.0`, ESLint `9.39.5`, Prettier `3.9.10` |

Dependencies are pinned in [frontend/package-lock.json](frontend/package-lock.json) and [backend/requirements-lock.txt](backend/requirements-lock.txt). Design rationale is documented in [docs/decisions.md](docs/decisions.md).

---

## Architecture

### Request & Data Flow

```text
Browser (127.0.0.1:3000)
  ├── SSR / RSC Pages ──► Next.js Server Components ──► API_ORIGIN (127.0.0.1:8000/api/v1/)
  └── Client Mutations ─► Same-Origin Proxy (/api/v1/*) ─► Django / DRF + CSRF Session Auth
                                                                ├── PostgreSQL 17 / SQLite
                                                                └── Razorpay Test Boundary
```

- **Server-owned authority:** Public pages fetch catalog data directly from Django via Server Components. Client mutations proxy through Next.js rewrites (`frontend/next.config.mjs`) so `API_ORIGIN` remains server-only, no broad CORS policy is required, and essential HttpOnly session cookies stay on one origin.
- **Scoped throttling:** Public catalog reads use a dedicated `1000/min` budget (`CatalogRateThrottle`), isolated from shopping (`180/min` anonymous, `300/min` authenticated), auth (`10/min`), and content submission (`10/hour`) throttles.
- **Immutable order integrity:** Checkout locks the cart and variants transactionally, validates aggregate stock across distinct configurations of the same variant, reserves stock for 20 minutes, and snapshots product/SKU/configuration/unit price on `OrderItem`.

### Directory Structure

```text
├── .github/workflows/ci.yml        # Backend (Postgres 17) & Frontend (lint/build/E2E) CI
├── backend/
│   ├── commerce/
│   │   ├── management/commands/    # seed_catalog, release_reservations
│   │   ├── migrations/             # Schema, Postgres search indexes, organizer gallery
│   │   ├── admin.py                # Staff-only catalog, stock & fulfillment admin
│   │   ├── authentication.py       # CsrfSessionAuthentication
│   │   ├── models.py               # Catalog, Cart, SavedConfiguration, Order, Payment
│   │   ├── payments.py             # Razorpay test-only provider boundary
│   │   ├── services.py             # Pricing, cart merge, reservation & release logic
│   │   ├── throttling.py           # Isolated catalog read throttle
│   │   ├── urls.py / views.py      # /api/v1/ endpoints
│   │   └── tests.py                # 25 commerce, security & payment boundary tests
│   ├── config/                     # Django settings, root URLs, WSGI entrypoint
│   ├── .env.example                # Backend environment template
│   ├── manage.py
│   ├── requirements.txt
│   └── requirements-lock.txt
├── frontend/
│   ├── public/images/              # Original concept product photography (WebP)
│   ├── src/
│   │   ├── app/                    # Next.js App Router pages, robots, sitemap
│   │   ├── components/             # UI, animations, studio 3D scene, cart, checkout, account
│   │   ├── hooks/use-commerce.ts   # TanStack Query hooks
│   │   ├── lib/                    # api.ts, server-api.ts, motion.ts, format.ts
│   │   ├── stores/ui.ts            # Transient overlay & toast Zustand state
│   │   └── types/commerce.ts
│   ├── tests/                      # Playwright commerce & motion E2E/a11y specs
│   ├── .env.example                # Frontend environment template
│   ├── next.config.mjs             # /api/v1/ & /media/ rewrites + security headers
│   ├── package.json
│   └── playwright.config.ts
├── docs/                           # Architecture, API, DB, design, motion & verification docs
│   └── screenshots/                # Desktop, mobile, studio 3D & storefront preview images
├── scripts/                        # start.ps1, capture-preview, check-motion, lighthouse audit
├── .env.example                    # Docker Compose PostgreSQL password template
└── docker-compose.yml              # Local PostgreSQL 17 service
```

### Key Storefront Routes

| Route | Purpose |
| --- | --- |
| `/` | Editorial homepage with hero, featured grid, interactive organizer story, categories & newsletter |
| `/shop` | Full catalog with keyword search, category/collection/price filters, sorting & pagination |
| `/collections` | Curated workspace collection overview |
| `/products/[slug]` | Product detail, variant swatches, image gallery with zoom modal, specifications & wishlist |
| `/studio/[slug]` | Modular Desk Organizer customizer with live backend pricing & procedural 3D preview |
| `/cart` & `/checkout` | Persistent bag management, configuration editing, Indian shipping address & Razorpay boundary |
| `/account`, `/account/orders/[id]`, `/account/reset` | Session auth, profile, address book, order detail & password recovery |
| `/wishlist`, `/story`, `/contact`, `/policies/[slug]` | Saved objects, studio story, persisted contact form & studio policies |

For the full `/api/v1/` endpoint reference and database schema overview, see [docs/api.md](docs/api.md) and [docs/database.md](docs/database.md).

---

## Getting Started

### Prerequisites

- **Node.js** `22+` and **npm**
- **Python** `3.12+`
- **Docker Desktop** *(optional, only needed for local PostgreSQL; SQLite works out of the box)*
- Ports `3000` (storefront) and `8000` (Django API) available on `127.0.0.1`

### 1. Installation (PowerShell)

Run from the project root:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env.local
Set-Location frontend
npm ci
Set-Location ..
```

<details>
<summary>Windows fallback if <code>ensurepip</code> is blocked in your environment</summary>

```powershell
python -m venv --without-pip .venv
python -m pip --python .venv\Scripts\python.exe install -r backend\requirements.txt
```

</details>

### 2. Database & Seed Catalog

The default setup uses a local git-ignored SQLite database (`backend/db.sqlite3`), requiring zero extra database installation:

```powershell
.\.venv\Scripts\python.exe backend\manage.py migrate
.\.venv\Scripts\python.exe backend\manage.py seed_catalog
.\.venv\Scripts\python.exe backend\manage.py collectstatic --noinput
```

`seed_catalog` is idempotent and preserves existing product edits and stock counts when rerun. No staff password or customer account is seeded; create a Django Admin user interactively if needed:

```powershell
.\.venv\Scripts\python.exe backend\manage.py createsuperuser
```

### 3. Local PostgreSQL (Optional)

To run against PostgreSQL 17 via Docker Compose instead of SQLite:

```powershell
Copy-Item .env.example .env
docker compose up -d db
```

Add `DATABASE_URL` to `backend/.env`:

```dotenv
DATABASE_URL=postgresql://objectory:objectory_dev@127.0.0.1:5432/objectory
```

Then rerun `migrate` and `seed_catalog`. SQLite data does not migrate automatically into PostgreSQL. Change the default password in shared environments.

### 4. Start the Application

**Option A — Single helper script (PowerShell):**

```powershell
.\scripts\start.ps1
```

This runs migrations and catalog seeding, starts Django in the background (`--noreload`), launches the Next.js dev server in the current terminal, and stops the backend cleanly when Next.js exits.

**Option B — Two separate terminals (recommended for active backend debugging):**

Terminal 1 (project root):

```powershell
.\.venv\Scripts\python.exe backend\manage.py runserver 127.0.0.1:8000
```

Terminal 2:

```powershell
Set-Location frontend
npm run dev
```

Once started, open:
- **Storefront:** [http://127.0.0.1:3000](http://127.0.0.1:3000)
- **API Health:** [http://127.0.0.1:8000/api/v1/health/](http://127.0.0.1:8000/api/v1/health/)
- **Django Admin:** [http://127.0.0.1:8000/admin/](http://127.0.0.1:8000/admin/)

Expected health response on initial local setup:

```json
{
  "status": "ok",
  "catalog_count": 8,
  "database": "sqlite-development",
  "payments_enabled": false,
  "is_demo": true
}
```

> **Origin consistency tip:** Stick to one consistent hostname (`127.0.0.1` or `localhost`, defaulting to `127.0.0.1`) while browsing so your session and CSRF cookies stay attached to the same origin.

---

## Environment Variables

### Frontend (`frontend/.env.local`)

| Variable | Description | Default / Example |
| --- | --- | --- |
| `API_ORIGIN` | Server-only Django API URL used by RSC & rewrites | `http://127.0.0.1:8000` |
| `NEXT_PUBLIC_SITE_URL` | Canonical storefront origin for metadata & sitemap | `http://127.0.0.1:3000` |

### Backend (`backend/.env`)

| Variable | Description | Default / Example |
| --- | --- | --- |
| `DJANGO_DEBUG` | Enable debug mode (`false` enforces strict production checks) | `true` |
| `DJANGO_SECRET_KEY` | Django cryptographic key (`50+` chars required in prod) | `local-development-only-...` |
| `DJANGO_ALLOWED_HOSTS` | Comma-separated allowed backend hostnames | `127.0.0.1,localhost` |
| `DATABASE_URL` | PostgreSQL connection URL; omit for local SQLite | Unset (`sqlite`) |
| `CSRF_TRUSTED_ORIGINS` | Comma-separated trusted frontend origins | `http://127.0.0.1:3000,http://localhost:3000` |
| `SITE_URL` | Origin used when building password recovery links | `http://127.0.0.1:3000` |
| `PAYMENTS_ENABLED` | Enable Razorpay test-mode checkout boundary | `false` |
| `RAZORPAY_KEY_ID` | Razorpay **test** key ID (`rzp_test_...`; live keys rejected) | Empty |
| `RAZORPAY_KEY_SECRET` | Razorpay **test** key secret | Empty |
| `RAZORPAY_WEBHOOK_SECRET` | HMAC secret for `/api/v1/payments/webhook/` | Empty |
| `EMAIL_BACKEND` | Django email backend class | `django.core.mail.backends.console.EmailBackend` |
| `DEFAULT_FROM_EMAIL` | Sender address for recovery emails | `studio@objectory.example` |

### Docker Compose (`.env`)

| Variable | Description | Default |
| --- | --- | --- |
| `POSTGRES_PASSWORD` | Development password for `postgres:17-alpine` container | `objectory_dev` |

Never commit `.env` or `.env.local` secrets. Production startup (`DJANGO_DEBUG=false`) raises a `RuntimeError` if `DJANGO_SECRET_KEY` starts with `local-development` / is shorter than 50 characters, or if `DATABASE_URL` does not point to PostgreSQL.

---

## Available Scripts

### Frontend (`frontend/package.json`)

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js dev server with Webpack on `127.0.0.1:3000` |
| `npm run build` | Production build with Webpack (requires Django API for catalog/sitemap) |
| `npm run start` | Serve built Next.js storefront on `127.0.0.1:3000` |
| `npm run typecheck` | Generate Next.js route types (`next typegen`) and run `tsc --noEmit` |
| `npm run lint` | Run ESLint across `frontend/` |
| `npm run format` / `npm run format:check` | Format or verify Prettier formatting in `frontend/src` |
| `npm run test:e2e` | Run Playwright shopping, motion, responsive & axe accessibility tests |

### Backend (`backend/manage.py`)

| Command | Purpose |
| --- | --- |
| `migrate` | Apply Django & commerce database migrations |
| `seed_catalog` | Seed the 8 demonstration products idempotently |
| `collectstatic --noinput` | Gather admin/DRF static assets into `backend/staticfiles/` |
| `createsuperuser` | Create a staff account interactively for Django Admin |
| `release_reservations` | Release expired (>20 min) pending checkout stock holds |
| `check` / `makemigrations --check --dry-run` | Run Django system checks and detect model/migration drift |
| `test commerce` | Execute the 25 backend commerce & security boundary tests |

### Project Utilities (`scripts/`)

| Script | Purpose |
| --- | --- |
| `.\scripts\start.ps1` | Migrate, seed, launch Django in background & run Next.js dev server |
| `node scripts/wait-for-app.mjs` | Poll `/api/v1/health/` and storefront root until both respond (`60s` timeout) |
| `node scripts/capture-preview.mjs` | Capture desktop, mobile, shop, studio fallback & 3D WebGL screenshots |
| `node scripts/capture-motion.mjs` | Capture hero & organizer story chapter transition screenshots |
| `node scripts/check-motion.mjs` | Verify scroll reveal transforms, focus return on dialogs & zero console errors |
| `node scripts/audit-performance.mjs` | Run Lighthouse desktop & mobile audits into `docs/audits/` |
| `node scripts/prepare-assets.mjs <src-dir>` | Resize & optimize source images into `frontend/public/images/*.webp` |

---

## Verification and Testing

### Backend Checks

From the project root:

```powershell
.\.venv\Scripts\python.exe backend\manage.py check
.\.venv\Scripts\python.exe backend\manage.py makemigrations --check --dry-run
.\.venv\Scripts\python.exe backend\manage.py test commerce
```

### Frontend & Browser E2E Checks

From `frontend/`:

```powershell
npm run lint
npm run typecheck
npm run format:check
npm run build
npx playwright install chromium
# Ensure both backend (127.0.0.1:8000) and frontend (127.0.0.1:3000) are running:
npm run test:e2e
```

To point Playwright at an existing Chromium/Chrome binary on Windows without downloading a new one:

```powershell
$env:PLAYWRIGHT_EXECUTABLE_PATH = "C:\Program Files\Google\Chrome\Application\chrome.exe"
```

Browser tests create clearly named sample accounts and contact records in the active development database; run them against a disposable database for repeatable CI. Backend tests run against an isolated test database, and payment/webhook tests mock the provider boundary. See [docs/verification.md](docs/verification.md) for executed checks, Lighthouse baselines, and resolved issues.

---

## Production Build and Deployment

To build and serve the production storefront locally (with Django running on `127.0.0.1:8000`):

```powershell
Set-Location frontend
npm run build
npm run start
```

The Django API must be reachable during `npm run build` for sitemap generation and static/catalog routes.

For full deployment instructions—including **Vercel** frontend setup, **Linux Gunicorn + PostgreSQL 17** backend hosting, scheduling `release_reservations` every minute, and testing real **Razorpay sandbox** webhooks—follow [docs/deployment.md](docs/deployment.md).

---

## Troubleshooting

- **`python -m venv .venv` fails because `ensurepip` is disabled:** Use `python -m venv --without-pip .venv` followed by `python -m pip --python .venv\Scripts\python.exe install -r backend\requirements.txt`.
- **Cart or login session drops between requests:** Access both apps via the same host (`127.0.0.1`) rather than mixing `localhost:3000` and `127.0.0.1:3000`, and verify `CSRF_TRUSTED_ORIGINS` in `backend/.env`.
- **Checkout returns `503`:** By design, `/api/v1/checkout/create/` rejects order creation when `PAYMENTS_ENABLED=false` or test Razorpay credentials are missing.
- **Why `--webpack` is passed in `frontend/package.json`:** Next.js dev/build scripts explicitly pass `--webpack` to avoid Windows Turbopack/SWC filesystem issues documented in [docs/decisions.md](docs/decisions.md).
- **Playwright cannot launch Chromium:** Run `npx playwright install chromium` inside `frontend/` or set `PLAYWRIGHT_EXECUTABLE_PATH` to a local `chrome.exe`.

---

## Known Limitations

- **Local SQLite mode:** Docker/PostgreSQL is optional for local exploration, so SQLite tests cannot verify PostgreSQL row-lock concurrency (`select_for_update`) under simultaneous last-unit checkout.
- **Unconfigured external services:** Razorpay sandbox keys, transactional/recovery email delivery, managed HTTPS media storage, distributed cache/rate limiting, monitoring, and social links are unconfigured by default.
- **Demonstration assets & operations:** Product photography and 3D organizer geometry are original illustrative concepts rather than manufacturing-approved assets; shipping/tax estimates, refunds, shipment tracking, newsletter unsubscribe automation, and legally reviewed policies remain future production work.

---

## Documentation Index

| Document | Contents |
| --- | --- |
| [docs/architecture.md](docs/architecture.md) | Request flow, session identity, state boundaries & checkout locking |
| [docs/api.md](docs/api.md) | Full `/api/v1/` endpoint table, query filters, error shape & rate limits |
| [docs/database.md](docs/database.md) | Normalized models, constraints, uniqueness rules & snapshot design |
| [docs/design-system.md](docs/design-system.md) | Palette tokens, fluid typography, spacing, layers & dialog rules |
| [docs/animation-system.md](docs/animation-system.md) | GSAP/ScrollTrigger/Lenis lifecycle, choreography & reduced-motion fallbacks |
| [docs/motion-audit.md](docs/motion-audit.md) | Motion implementation audit & verification measurements |
| [docs/assets.md](docs/assets.md) | Concept asset provenance, 3D geometry & font/icon licensing |
| [docs/decisions.md](docs/decisions.md) | Stack pins, architectural tradeoffs & official documentation references |
| [docs/verification.md](docs/verification.md) | Executed test suites, Playwright runs, Lighthouse scores & known gaps |
| [docs/deployment.md](docs/deployment.md) | Vercel + Gunicorn/PostgreSQL deployment guide & production launch gates |
| [docs/progress.md](docs/progress.md) | Phase-by-phase implementation status & next production steps |
