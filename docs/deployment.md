# Deployment and launch checklist

## Frontend
Deploy `frontend/` to Vercel using the Node runtime, `npm ci`, and `npm run build`. Set server-only `API_ORIGIN` to the HTTPS backend and `NEXT_PUBLIC_SITE_URL` to the storefront origin. The backend must be available during sitemap generation. Next.js rewrites `/api/v1/` and `/media/` to the backend. Verify Set-Cookie forwarding with the exact production domain and platform.

## Backend
Use a managed Python 3.12 host and PostgreSQL. Install `backend/requirements.txt`, set environment variables, run migrations and `collectstatic`, then start `gunicorn config.wsgi:application --bind 0.0.0.0:$PORT` from `backend/`. Gunicorn is a Linux production dependency; Windows development uses runserver. The supplied exact lock records the verified Windows environment; generate and audit a Linux deployment lock including Gunicorn before freezing a production release. Configure HTTPS at the hosting edge and secure proxy headers according to your provider’s trusted proxy topology.

Required settings: `DJANGO_DEBUG=false`, a unique 50+ character `DJANGO_SECRET_KEY`, restricted `DJANGO_ALLOWED_HOSTS`, PostgreSQL `DATABASE_URL`, exact `CSRF_TRUSTED_ORIGINS`, and `SITE_URL`. The application refuses insecure secret/SQLite production startup. Set a shared cache for rate limits before running multiple workers. Configure operational logging and errors without recording addresses, password/token payloads or secrets.

Use original accurate product media stored in a supported HTTPS object store/CDN. Provide validated uploads through staff-only Django Admin. The local backend media server is development-only. Production media must be served by the hosting platform, storage provider or reverse proxy, with appropriate file validation and cache settings.

Create a staff account interactively with `manage.py createsuperuser`. Never seed or commit staff passwords. Django Admin supports products, images, variants, stock, configuration options, customer addresses, subscriptions, messages and fulfillment states. Payment records/order snapshots remain read-only; unpaid orders cannot be marked paid manually.

## Razorpay sandbox
Get keys from your own Razorpay test account. Set `PAYMENTS_ENABLED=true`, `RAZORPAY_KEY_ID=rzp_test_...`, `RAZORPAY_KEY_SECRET` and a distinct `RAZORPAY_WEBHOOK_SECRET`. Configure HTTPS webhook URL `/api/v1/payments/webhook/` and subscribe to `payment.captured`. Verify successful capture, failed/retried attempts, invalid signatures, mismatched amounts, delayed webhooks and replayed events using real sandbox credentials. The implementation rejects live keys.

Run `python manage.py release_reservations` every minute. A capture arriving after an expired stock reservation currently requires manual provider reconciliation: it is rejected rather than overselling stock. Monitor and alert on those events. Provider calls occur inside the checkout transaction; move to an outbox/reconciliation design before high-volume commerce. A provider-created order whose DB transaction fails also needs provider reconciliation.

## Launch gates

- PostgreSQL migrations and concurrent checkout stock tests on the exact production database.
- HTTPS cookie/proxy behavior, session lifetime, distributed rate limiting and cross-customer isolation.
- Real sandbox end-to-end verification and payment reconciliation alerts; separate live-commerce enablement review.
- Original manufactured product images, validated configurable combinations, inventory sourcing, accurate tax and shipping/serviceability rules.
- Customer support channel, actual company identity, legally reviewed privacy/terms/shipping/returns, retention and deletion workflow.
- Transactional email provider, email verification if required, password recovery delivery, newsletter unsubscribe and mailing integration.
- Monitoring, backups, restore exercise, incident ownership, secret rotation, dependency audit and security review.
- Production performance/accessibility measurements. Any local Lighthouse result is a development benchmark, not a production claim.
- Change robots/indexing and add valid Product/Offer schema only when data represents real products available for sale.
- Fulfillment shipment/tracking, refunds/cancellations and logistics integration before live orders.

No services were deployed and no credentials were invented by this implementation.
