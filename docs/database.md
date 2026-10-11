# Database

The normalized catalog has Category, Collection, Product, ProductImage, ProductVariant, CustomizationOption and CustomizationValue. Catalog prices and option deltas are decimal. Products have unique slugs, variants have unique SKUs, and option keys are unique per product/option. Stock is nonnegative. Deactivating a product hides it and rejects purchases.

Customer data: Django User, Address, Cart, CartItem, SavedConfiguration and WishlistItem. Guests have a unique session-associated cart; customers have one cart. Lines are unique by cart, variant and stable SHA-256 configuration hash. Quantities are constrained to 1–10. Cart uniqueness does not bypass aggregate stock validation.

Orders: Order, OrderItem, Payment and PaymentEvent. Order items persist product, SKU, configuration and price snapshots. Catalog edits do not change history. Orders reserve inventory before requesting a provider order. Provider IDs and webhook event IDs are unique. Protected relations prevent deleting a variant still used by a cart or payment history.

Content: consent-versioned NewsletterSubscription and ContactMessage.

Run Django migrations with either the SQLite convenience mode or PostgreSQL 17 from Compose. Tests ran with SQLite locally; CI is configured to run them with PostgreSQL but has not been executed remotely. SQLite does not implement the production row-lock semantics. See the verification report for actual executed results.
