# API

Base: `/api/v1/`. JSON responses; decimal money as strings. API errors use `{ "error": { "code": "...", "details": ... } }`. Django session cookies identify the owner. Fetch `/csrf/` first and send `X-CSRFToken` on browser mutations. Same-origin proxy means no permissive CORS setup is necessary.

| Endpoint | Methods | Purpose |
| --- | --- | --- |
| `health/` | GET | Database health, catalog count and demonstration state |
| `csrf/` | GET | Session initialization, CSRF token, current profile |
| `products/` | GET | Paginated public catalog |
| `products/{slug}/` | GET | Product, active catalog details, variants and images |
| `products/{slug}/configurator/` | GET | Configurator options/defaults/rules |
| `categories/`, `collections/`, `collections/{slug}/` | GET | Category and collection metadata |
| `configurations/validate/` | POST | Server price/validity for selected variant and options |
| `configurations/`, `configurations/{uuid}/` | GET, POST, DELETE | Owner’s saved designs |
| `cart/`, `cart/items/`, `cart/items/{uuid}/` | GET, POST, PATCH, DELETE | Owner’s persistent bag |
| `wishlist/`, `wishlist/items/`, `wishlist/items/{product_uuid}/` | GET, POST, DELETE | Owner’s saved objects |
| `auth/register/`, `auth/login/`, `auth/logout/` | POST | Session account access and guest merge |
| `auth/password-reset/`, `auth/password-reset/confirm/` | POST | Single-use password recovery |
| `account/profile/` | GET, PATCH | Signed-in profile |
| `account/addresses/`, `account/addresses/{uuid}/` | GET, POST, DELETE | Signed-in address book |
| `account/orders/`, `account/orders/{uuid}/` | GET | Signed-in order history |
| `orders/{uuid}/` | GET | Current session/cart’s order details |
| `checkout/preview/`, `checkout/create/` | POST | Authoritative totals / idempotent reservation |
| `payments/verify/`, `payments/webhook/` | POST | Captured payment verification / signed events |
| `newsletter/subscribe/`, `contact/` | POST | Consent-based signup and contact persistence |

Catalog query parameters: `q`, `category`, `collection`, `min_price`, `max_price`, `featured=true`, `sort=price|-price|newest|name`, `page`. Page size is 12. Malformed numeric filters are ignored safely, and malformed pages default to 1.

Cart input: `{ "variant_id": "uuid", "quantity": 1, "configuration": { "material": "aluminum", "finish": "matte", "size": "standard", "arrangement": "balanced" } }`. An empty configuration means the standard, uncustomized object. A non-empty configuration must include all required options. Walnut + brushed finish is rejected. Client prices are ignored.

Checkout input: `email`, an Indian `address` object, explicit `consent: true` and UUID `idempotency_key`. The provider must be enabled with test credentials or the API returns 503 without creating an order. Authorization is never inferred from an object UUID alone.

Auth is limited to 10 requests/minute; content submissions to 10/hour. Public catalog reads have a separate 1,000/minute IP budget. Other API limits are 180 guest or 300 customer requests/minute. Use a shared cache and trusted edge rate limiting in deployment; server-rendered reads share the frontend server’s IP.
