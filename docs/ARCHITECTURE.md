# Architecture — scalable without premature complexity

## Current Phase 1

- Next.js App Router delivers the user-facing site.
- Typed `Product` models are exposed from `src/lib/catalog.ts`.
- Product cards, browse filters, product purchase controls and site navigation are independent components.
- The shopping bag uses browser localStorage. The optional browser storage choice gates wishlist and comparison persistence. Revoking permission erases saved lists from localStorage while leaving the bag and in-memory selections available. Staff authentication uses a separate Supabase cookie flow scoped to the admin routes.
- No server database or payment gateway is active.

## Recommended production module boundaries

```text
src/modules/
  catalog/          Product + collections + attribute rules
  inventory/        Stock per SKU, reservations, concurrency safeguards
  pricing/          Authoritative prices, sale rules, vouchers
  checkout/         Server-authoritative quote, shipping, tax, order draft
  orders/           Idempotent creation and order state machine
  payments/         PayHere hosted checkout + signature verification
  shipping/         Delivery zones, carrier adapters, tracking
  customers/        Guest and eventual customer identities
  content/          Campaigns and editorial content
src/integrations/
  payhere/          Provider adapter + signed notifications
  couriers/         Courier-specific implementations
  notifications/    Transactional email/SMS service
src/db/             PostgreSQL schema, Drizzle migrations and repositories
```

Avoid microservices initially. Use separate modules behind explicitly typed interfaces inside one deployable application. Prefer dependency injection at integrations where a provider may change.

## Long-term data model (outline)

- `products`: ID, slug, title, family, status, copy.
- `product_options`: size, colour and optional fit.
- `product_variants`: SKU, parent product, options, display image, inventory policy.
- `inventory_movements`: stock adjustments with reason and timestamps.
- `orders` / `order_items`: snapshot of purchased SKU, title, unit price, quantity, address and status.
- `payment_attempts`: provider, external reference, amount, currency, verified status, event ID.
- `shipping_quotes` / `shipments`: zone, fee, carrier, status and tracking reference.
- `admin_users`: authenticated staff roles (no public admin dashboard without auth).

Keep LKR amounts as **integers in minor units or a consistent decimal representation**, never floating-point price calculations. If prices are stored in whole LKR, document that convention clearly.

## Non-negotiable security rules

1. Never accept browser-supplied totals as authoritative.
2. Never collect or store raw card credentials.
3. Verify PayHere server callbacks using the provider's documented signature scheme.
4. Process duplicate callbacks idempotently.
5. Use atomic inventory checks during order confirmation and cancellation/release flows.
6. Restrict admin operations behind authentication, authorization and audit logging.
7. Validate untrusted input server-side; rate-limit login, search abuse and orders.
8. Encrypt and back up personal data with explicit data-retention policies.
9. Deploy only with secret environment variables managed by the host; never `NEXT_PUBLIC_` secrets.
10. Add real uptime/error monitoring and a tested restore process before accepting real orders.

## Hosting decision gate

Default development is standard Next.js to preserve portability. Cloudflare Workers with vinext is an option, but its compatibility and free-tier constraints require testing for the exact payment callbacks, PostgreSQL client, admin authentication and runtime features. Avoid committing to the provider until the checkout integration proof-of-concept passes.

## Motion Edition

The homepage renders a campaign shell and streams featured catalogue content. Storefront styling lives in `src/app/motion-edition.css`. Customer overlays share a native dialog with focus restoration. Search uses the existing catalogue API and shows explicit unavailable states. Product cards and detail pages share the original catalogue model. Shelf filters are encoded in the URL.

The craft illustration uses a separate client chunk below the fold. Three.js is requested only after enabling the study. The primary image, product information and checkout markup render independently of the canvas.

Administration, database migrations, order and payment modules remain on the RC3 contracts. Browser test fixtures are isolated local servers.
