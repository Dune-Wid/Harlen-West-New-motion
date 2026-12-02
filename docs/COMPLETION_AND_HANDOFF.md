# HARLEN WEST — Full application handoff and launch gates

This project contains a **full-featured storefront and admin release candidate**. It is **not certified for live commerce** simply because source files are included; the owner's business data, Supabase project, payment merchant account, public hosting, and production tests must be completed.

## Delivered modules
- Editorial homepage with three-shot autoplay campaign, responsive layouts, occasion categories, brand story and product curation
- Search, catalogue filters, size/colour selection, accessible quick browse, wishlist, comparison, fit-style guidance, bag
- Product gallery: real Supabase photo assets take precedence; placeholders visibly marked where photos are missing
- Guest checkout (off by default), server-verified prices, delivery fees, COD, prepared PayHere hosted card flow and signed webhook
- Authenticated owner/manager/fulfilment administration: products, drafts, publishing, colours, SKUs, inventory adjustments/history, photos, orders, staff roles and shipping/contact/policy settings
- SQL migrations for inventory reservations, order state transitions, stock ledger, staff access management, RLS and public availability only
- Separate customer pages for shipping, returns, privacy, terms and contact, reading owner-configured details

## Installation on Windows / VS Code
1. Back up the earlier `HARLEN_WEST_Complete_Phase3C3a` folder; do **not** overwrite it. Extract this project to a new folder.
2. Copy only `.env.local` from the old project to the new root; never copy it into a public repo, chat, or screenshot.
3. Use Node.js 22 or later. Open the folder in VS Code.
4. Run `npm install`, `npm test`, `npm run verify:release`, `npm run typecheck`, and `npm run build`.
5. Stop any existing server on port 3000, then run `npm run dev`.
6. Test `http://localhost:3000`, `/shop`, `/shop/<existing-product-slug>`, `/admin/login`, `/admin/catalog`, `/admin/inventory`, `/admin/orders`, `/admin/team`, `/admin/settings`.

## Migrations (existing HARLEN WEST Development Supabase project)
Your Phase 3A, 3B, 3C and 3C.3 migrations are **already applied** and should not be rerun. Create a backup first. In Supabase SQL Editor run **in order**:
1. `supabase/migrations/20261117000100_harlen_west_commerce.sql` (base commerce, storage, orders, payment routines)
2. `supabase/migrations/20261117000200_harlen_west_policy_content.sql` (editable legal/policy text)
3. `supabase/migrations/20261117000300_harlen_west_team_access.sql` (owner-only access removal)

Check every result for errors; do not skip a failed migration. The scripts are additive, not a reset. Next run `supabase/verification/commerce_release_checks.sql` and manually verify policies in the SQL editor. **Do not rerun the demo seed** in a database you use for business data.

## Environment (`.env.local`)
Required for existing Supabase connection: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `HW_CATALOG_SOURCE=supabase`.

New sensitive variable: `SUPABASE_SECRET_KEY`. Get it from your *existing* Supabase project's API keys. It is **server-only**. Never prefix with `NEXT_PUBLIC_` or check it into Git.

`HW_ENABLE_CHECKOUT=false`, `HW_ENABLE_PAYHERE=false`, and `HW_ENABLE_INDEXING=false` are the safe default. Contact, delivery, all four policy pages, and merchant settings must be completed before changing any of those flags.

## How the store is managed
- Products and photos: `/admin/catalog` → edit shirt → add colours/sizes/SKUs and images → publish
- Real stock: `/admin/inventory` → Manage → record an adjustment and reason → inspect audit trail
- Owner store settings: `/admin/settings` → shipping fee, free-shipping threshold, email/WhatsApp, editable public policy text
- Orders: `/admin/orders` → inspect and move through allowed statuses. Card orders must be confirmed by PayHere callback; returning to a thank-you page is not proof of payment.
- Team: `/admin/team` → invite, change role, or revoke access. The last owner and self-removal are prohibited by database checks.

## Still required for a real commercial launch
- Genuine product photos (all colourways), final measurements, confirmed fabric descriptions, stock counts, LKR prices, shipping coverage/fees and authentic product claims
- Approved privacy/terms/delivery/returns text from the business, published and verified. The app requires substantive policies and customer support email before checkout is enabled.
- Merchant account, verified PayHere domains/secrets, public HTTPS callback (sandbox and live), real courier workflow, notification-provider verification
- A dependable hosting plan, Supabase backup plan, abuse/rate-limiting protections, monitoring and recovery procedures; no reliance on unbounded Free tiers
- End-to-end staging tests on desktop and mobile: failed payment, repeated webhook, duplicate checkout, concurrent last-SKU orders, low stock, cancellation, refunds/chargebacks, order notification failures, lost sessions, staff privilege downgrades, storage uploads, and delivery edge cases
- Payment reconciliation/expiry for PayHere orders that never receive callbacks; until implemented, keep card processing OFF
- SEO indexing and real marketing/copy only after legal and inventory readiness. Product concepts must not be presented as genuine stock.

## Rollback and emergency stop
- Restore previous *code* by switching to your backup folder or Git revision.
- Turn off `HW_ENABLE_CHECKOUT`, `HW_ENABLE_PAYHERE`, and `HW_ENABLE_INDEXING` immediately if production readiness is uncertain.
- To stop placing orders while preserving existing records, see `supabase/rollback/20261117000100_disable_commerce.sql` and read the instructions carefully. Do **not** revoke live payment callbacks without reconciliation.
- **Do not delete database tables or reset your Supabase project**; your customer/order data lives there independently of this ZIP.

## Business decisions still required
1. Courier(s), Sri Lankan delivery coverage, fee/threshold, ETA, COD acceptance rules
2. Official support email and WhatsApp number
3. Written returns/exchanges, delivery, privacy and purchasing terms
4. Final product photos, launch SKUs/stock, confirmed size charts and fabric specs
5. Whether to activate PayHere at launch or start with COD, and verified merchant credentials

These unknowns are intentionally not invented in this source package.
