# Decisions

- **Next.js 16.4.0 and React 19.3.0:** selected from the registry and installed with a lockfile. React Three Fiber 9.8.1 supports React 19 below 19.4; Drei 10.7.9 supports the selected Fiber/React versions. Check lockfile versions before upgrading.
- **Fresh-checkout type checking:** `npm run typecheck` generates Next.js route declarations before running TypeScript, so CI does not rely on an existing `.next` directory.
- **Webpack for local development/build:** Next.js’s default Windows Turbopack/SWC configuration path failed inside the restricted filesystem environment. The documented scripts use webpack; verified local preview runs outside the OS sandbox.
- **ESLint 9.39.5 compatibility pin:** the current Next.js React and JSX accessibility plugins declare support through ESLint 9. ESLint 10 was checked but rejected to avoid unsupported peer combinations. ESLint 9 is deprecated upstream; upgrade when those plugins declare compatibility with ESLint 10. This is a development tooling limitation, separate from the clean runtime dependency audits.
- **Django 5.2 LTS / DRF 3.17.2:** supported pairing with Python 3.12. The dependency audit identified two advisories in the initially selected DRF 3.16.1; upgrading to 3.17.2 cleared both. Versions are pinned in the generated requirements lock. No unsupported globally installed Django is used.
- **One focused commerce Django app:** at this catalog size, one cohesive app is easier to inspect than eight mostly empty apps. Models and services keep authentication, catalog, pricing and payment responsibilities separate without prematurely splitting migrations.
- **Sessions with same-origin proxy:** avoids bearer tokens in local storage and avoids broad CORS. Essential cookies and CSRF apply to guests too.
- **Separate public catalog throttling:** server-rendered catalog requests share a server IP. A distinct 1,000/minute read budget prevents catalog prefetches from consuming the guest shopping budget; auth and content submissions retain lower limits. Product cards disable automatic route prefetching, and product/metadata reads share request-local React memoization. Configure a shared cache and trusted edge rate limiting before multiple-worker deployment.
- **SQLite is only a convenience mode:** all models target PostgreSQL. SQLite tests verify behavior but cannot verify PostgreSQL row-lock concurrency. Production refuses SQLite.
- **Original AI-generated development photographs:** no scraped or unlicensed brand photographs. They are illustrative concept assets and must be replaced with accurate original product photography before selling.
- **Original procedural 3D preview:** real Three.js geometry, no claim of a licensed manufacturer model. The photograph fallback is clearly labeled as a static reference. Shape/material fidelity must be validated before manufacturing.
- **Brand typography and palette override generic skill defaults:** the brief explicitly calls for warm ivory, olive and an editorial serif. Instrument Serif is paired with locally served Manrope. Sharp surfaces and a 2px control radius; circular color swatches only.
- **Motion intensity 5, design variance 7, visual density 3:** hero hierarchy, useful scroll reveals, light product parallax and selection feedback. No scroll pinning was added where it would slow shopping. CSS handles small interactions, GSAP owns the animation layer, Lenis synchronizes only on desktop with reduced-motion support.
- **Demonstration discovery only:** robots excludes indexing and no sale Offer/rating schema is emitted for sample stock. Breadcrumb metadata is supplied for product navigation.
- **No fabricated commerce claims:** no verified reviews, popularity counts, certified materials, real shipment promises or pretend payment success.

Official documentation checked during setup:
- https://nextjs.org/docs/app/getting-started/installation
- https://www.djangoproject.com/download/
- https://www.django-rest-framework.org/community/release-notes/
- https://gsap.com/resources/React/
- https://github.com/darkroomengineering/lenis
- https://r3f.docs.pmnd.rs/getting-started/introduction
- https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps/
