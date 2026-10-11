# Architecture

OBJECTORY STUDIO is a local-first development implementation with a Vercel-compatible Next.js 16 App Router storefront and a Django 5.2 LTS / DRF 3.17.2 commerce service. The SQLite convenience mode makes local development possible without Docker; production explicitly requires PostgreSQL.

## Request flow
Public pages use Server Components to load catalog content directly from Django. Client interactions reach `/api/v1/` through a same-origin Next.js rewrite. The server API origin stays server-only. No product catalog is embedded in React.

Django owns prices, inventory, supported configurations and order totals. Client price estimates never determine checkout amounts. Money uses Python `Decimal` and database decimal columns, serialized as strings. Razorpay receives integer paise.

## Identity
Essential HttpOnly Django session cookies identify authenticated customers and anonymous shopping sessions. All browser writes, including guest cart and login writes, require CSRF tokens. The browser initializes its session before concurrent cart/wishlist requests. Login rotates the session and transactionally merges the guest cart, wishlist and designs into the customer cart, bounded by stock and quantity limits.

Customer endpoints always filter by the current owner. A UUID is an identifier, not authorization. Staff operations use Django Admin. Payment transaction records and immutable order snapshots are read-only in the admin. Fulfillment transitions cannot turn an unpaid order into a paid order.

## State and rendering
TanStack Query manages cart, wishlist, profile, address and order state. Zustand contains only transient overlay and notification state. React Hook Form and Zod validate customer input; DRF independently validates it on the backend. Homepage and catalog markup are server-rendered. The procedural Three.js concept scene is dynamically imported only in the studio and uses an on-demand frame loop.

## Checkout and stock
Checkout locks the cart and variants in a consistent order, validates aggregate quantity across configurations, reserves stock and creates immutable line snapshots inside a transaction. It calls the payment-provider boundary and rolls back database changes on provider failure. A client-generated UUID makes repeated requests idempotent for a cart. A pending reservation expires after 20 minutes. Run `release_reservations` every minute in deployment.

Payment success requires a valid Razorpay signature, a captured provider payment, matching amount, currency and provider order. Webhooks verify raw-body HMAC and unique event IDs. Repeated captures and events do not decrement stock twice. Paid orders remove only purchased quantities/configurations from the cart. A failed payment attempt leaves the order unpaid and allows retry.

## Boundaries
The backend deliberately rejects live Razorpay keys. Test credentials were not supplied; real sandbox provider verification is still required. Production media is served by an approved HTTPS storage origin or a properly configured backend media service. Contact/newsletter records persist; delivery automation is not configured. See `deployment.md` and `progress.md` for the operational gaps.
