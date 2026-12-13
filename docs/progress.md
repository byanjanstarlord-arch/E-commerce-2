# OBJECTORY STUDIO implementation progress

## Scope
Local Next.js App Router + Django REST Framework commerce application. No public deployment or live payments. Seed inventory, prices and imagery are demonstration assets.

## Plan
1. Foundation: strict TypeScript, environment configuration, Django models/migrations, PostgreSQL Compose and SQLite local fallback, API communication.
2. Storefront: editorial homepage, responsive navigation, original concept imagery, GSAP/Lenis motion.
3. Catalog: eight editable products, backend filters/search, detail pages, variant selection.
4. Studio: data-driven organizer options, backend price validation, procedural 3D concept preview and image fallback.
5. Shopping: server-side guest cart, wishlist, session auth, guest cart reconciliation, saved configurations, account.
6. Checkout boundary: validated address, server totals, immutable order snapshot, Razorpay integration disabled without credentials.
7. Verification: backend tests, lint/typecheck/build, browser shopping workflows, accessibility and responsive checks.

## Current state

The working local commerce slice is implemented. The catalog is served from Django; the storefront does not substitute a hardcoded catalog when the API is unavailable. The local database is SQLite. PostgreSQL models, migrations and Compose configuration are present, but PostgreSQL has not been executed on this machine.

| Brief phase | Status |
| --- | --- |
| 1. Architecture and foundation | Implemented; installation, migrations, seed, type checking and build verified locally |
| 2. Storefront and motion | Refined cinematic hero, editorial/image masks, scoped GSAP card effects, interactive organizer chapters, synchronized Lenis and live reduced-motion/touch fallbacks; see motion-audit.md |
| 3. Catalog and product detail | Implemented; backend filters, search, sorting, detail, gallery, variants and wishlist |
| 4. Customization studio | Implemented for the organizer; procedural 3D concept, fallback photo, validated prices, saves and cart editing |
| 5. Cart and customer accounts | Implemented; persistent guest/session state, registration/login, recovery, profile, addresses and guest reconciliation |
| 6. Checkout and orders | Integration boundary implemented and tested with a mocked provider; real sandbox payment and PostgreSQL concurrency verification remain open |
| 7. Administration | Staff-only catalog/media/inventory and supported fulfillment administration implemented |
| 8. Production polish | Local checks and audit artifacts supplied; operational configuration and launch gates remain open |

## Resume here

1. Read `verification.md` for executed checks and `deployment.md` for launch gates.
2. Use `scripts/start.ps1` to run the local app. No staff password is seeded; create one interactively if needed.
3. Run migrations and the backend suite on PostgreSQL. Add and execute concurrent last-unit checkout/reservation tests on that database; SQLite cannot validate row locks.
4. Configure your own Razorpay **test** credentials and HTTPS webhook. Verify real success, failure, amount/signature mismatch, replay and delayed capture. Do not enable live commerce from this checkpoint.
5. Supply mail delivery, managed media, distributed cache/rate limits, monitoring, backups and final business policies before deployment.
6. Replace illustrative assets with manufacturing-approved product photographs/models and configure genuine stock, tax, shipping/serviceability, fulfillment and refunds.

Newsletter/contact submissions are persisted and staff-reviewable; mailing/support automation is not connected. Password recovery works with the configured email backend; the default console delivery generates a link for local development. Shipment tracking, refunds and transactional order email are not implemented. GitHub CI is configured, but remote CI and public deployment have not been executed.
