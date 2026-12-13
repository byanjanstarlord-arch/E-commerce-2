# Verification — 11 October 2026

Executed locally on Windows with Node 22.19.0, Python 3.12.10, SQLite and a Next.js production build. The browser used an existing compatible Chromium installation via `PLAYWRIGHT_EXECUTABLE_PATH`. No public deployment or real payment-provider transaction was performed. The motion refinement reran frontend checks; backend source was unchanged and its earlier test results below are retained.

## Executed checks

| Command / check | Result |
| --- | --- |
| Frontend `npm install` and lockfile synchronization | Completed; direct dependencies pinned, peer-compatible ESLint 9 selected |
| Backend virtual environment installation | Completed with Django 5.2.18 and DRF 3.17.2 |
| `manage.py migrate` | Three commerce migrations applied in SQLite; PostgreSQL-only index operations intentionally skipped |
| `manage.py seed_catalog` | Eight editable demonstration products; reruns preserve existing edits/inventory |
| `manage.py check` | No issues |
| `manage.py makemigrations --check --dry-run` | No model drift |
| `manage.py collectstatic --noinput` | Completed |
| `manage.py test commerce` | **25 passed** using an isolated SQLite test database |
| `npm run lint` | Passed |
| `npm run typecheck` | Passed |
| `npm run format:check` | Passed |
| `npm run build` | Passed; all storefront routes compiled |
| `npm run test:e2e` against `npm run start` | **9 scenarios passed** in the complete motion/commerce run |
| Final affected browser scenarios after contrast/label corrections | **3 motion + 1 responsive/accessibility scenarios passed**; the studio audit waits for asynchronous price validation to settle |
| `node scripts/check-motion.mjs` | No browser console/page errors; reveal and dialog focus-return assertions passed |
| `node scripts/capture-preview.mjs` | Desktop/mobile, catalog, fallback studio and real procedural 3D screenshots saved; no page errors |
| `npm audit --omit=dev` | No known runtime dependency vulnerabilities |
| `pip-audit` against installed requirements lock | No known vulnerabilities in the installed Windows backend dependencies |

The browser workflows exercise catalog/category search and empty results, guest bag persistence and quantity changes, wishlist removal, invalid/valid demonstration checkout, studio option rules and server prices, saved designs and configured-line edits, account registration/reconciliation/login/logout, addresses, newsletter consent and persisted contact messages.

Responsive checks covered **320, 375, 768, 1024 and 1440px** on the homepage, shop, organizer product and studio; no horizontal overflow was detected. Axe reported zero violations for the selected WCAG 2/2.1/2.2 AA rules on homepage, shop, organizer product, studio, account and contact. Automated checks are partial accessibility evidence; manual assistive-technology testing remains a launch task.

Backend tests cover authoritative decimal prices, invalid configurations, aggregate stock limits across configured lines, ownership, guest CSRF, customer reconciliation, private addresses, non-enumerating and single-use password recovery, newsletter consent, catalog/shopping rate-limit separation, order idempotency/snapshots, stock-change rejection, provider-error rollback, valid/invalid captured-payment verification, mismatched payment amounts, webhook replay and expired-reservation release. Payment calls are mocked at the provider boundary.

## Performance measurement

Lighthouse 13.5.0 measured the final local production homepage. The desktop profile now uses the official desktop configuration; the script verifies the resulting form factor and launches a fresh browser for each profile. These are lab results on this machine, not production Core Web Vitals.

| Profile | Performance | Accessibility | Best practices | SEO | LCP | CLS | Total blocking time |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Desktop | 100 | 100 | 100 | 66 | 0.69s | 0.00018 | 0ms |
| Mobile — fresh browser | 93 | 100 | 100 | 66 | 3.25s | 0.00003 | 59ms |
| Mobile — first sample | 85 | 100 | 100 | 66 | 2.69s | 0.00041 | 435ms |

Both mobile samples are retained: the first in `docs/audits/motion-mobile-first.json`, the fresh-browser repeat in `home-mobile.json/html`. Mobile performance varied from 85 to 93, with blocking time from 435ms to 59ms; the faster run must not be treated as a guaranteed score. All final samples measured CLS below 0.001. Card-frame bounds remained unchanged through live preference changes, and mobile story chapter selection retained exactly the same section height.

The prior mobile baseline was performance 89, LCP 3.32s and CLS 0.0017. The previous desktop-labeled report accidentally used mobile settings because the Node API does not apply a CLI preset flag; that old score is not a valid desktop comparison. The original mobile loading-boundary issue (CLS 0.2666) remains fixed by the full-viewport loading reservation.

Consistent mobile Performance 90+ and LCP ≤2.5s remain optimization targets. INP was not measured; total blocking time must not be represented as INP. SEO remains 66 because demonstration indexing is intentionally blocked. Full reports and the motion audit are retained under `docs/audits/` and `motion-audit.md`.

## Issues resolved during implementation

- Trailing-slash API redirects prevented the Next.js proxy reaching Django; both sides now agree on API paths.
- Guest cart/wishlist requests could race before a session existed; the client now initializes one shared session first.
- Homepage timelines mutated streamed content before hydration; the page-owned motion scope waits for its own hydration.
- Decimal checkout totals and serializer collection handling were corrected and covered by tests.
- Server catalog traffic consumed the shared guest shopping throttle; catalog reads now have a separate enforced budget, product-card prefetches are disabled and request-local product reads are shared.
- Accessibility audits now wait for streamed metadata and visible page content rather than inspecting an unsettled document.
- Two DRF 3.16.1 dependency advisories were resolved by upgrading to 3.17.2.

## Not verified / not connected

PostgreSQL migrations/indexes and row-lock concurrency have **not** run locally; Docker/PostgreSQL are unavailable. The configured GitHub PostgreSQL CI job has **not** run remotely. Concurrent last-unit checkout/reservation tests on PostgreSQL remain required.

Real Razorpay sandbox success/failure, production cookies/proxying, Linux Gunicorn startup, managed media storage, mail delivery, distributed cache/rate limiting, monitoring, backups and deployment have not been verified. The installed backend audit excludes Linux-only Gunicorn; audit the finalized Linux deployment lock separately. The ESLint 9 compatibility pin is deprecated upstream and should be upgraded when the Next.js React/accessibility plugins support ESLint 10.

Images and 3D geometry are original illustrative concepts, not manufactured product proof. Sample taxes/shipping and draft policies require real business input. Refunds, shipment tracking, transactional order mail and newsletter delivery/unsubscribe automation are not implemented. See `deployment.md` and `progress.md` for the remaining launch gates.
