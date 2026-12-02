# HARLEN WEST — Consolidated Commerce Release Roadmap

## Implemented in this source release candidate
- Cinematic, responsive homepage; editorial occasions, collections, browse/search/filter and product pages.
- Customer bag, wishlist, comparison, a non-medical fit/style assistant, guest checkout and private order-status confirmation.
- Supabase PostgreSQL catalogue, published products, colours, sizes/SKUs, inventory and signed-in staff dashboard.
- Product editing, published/draft workflow, SKU inventory adjustments and audit trail.
- Product photography upload and gallery organization using Supabase Storage.
- Staff-only order review and fulfilment statuses, shipping/contact settings and staff invites/roles.
- Server-side checkout amount validation, atomic stock reservations and COD order creation behind a disabled-by-default release switch.
- Optional PayHere hosted checkout/signature-verified notification and optional Resend email integration; these require your own accounts, configuration and live verification.

## Production launch blockers (must finish with real business information)
1. Run the new SQL migration in development/staging and verify all roles/policies and transaction paths.
2. Add accurate stock, real professional photographs, verified garment measurements, prices and descriptions.
3. Approve delivery charges/zones/courier terms, returns, exchanges, privacy, terms and support details.
4. Verify delivery notifications, backup/restore, security controls, bot/rate limiting, idempotency and observability.
5. End-to-end test COD orders and (if offering cards) obtain PayHere merchant approval, live HTTPS hosting, reconciliation/expiry handling and card-webhook verification.
6. Test mobile, tablet, 16:10 desktop and keyboard accessibility, then run `npm test`, `npm run typecheck`, `npm run lint` and `npm run build` after installing dependencies.
7. Choose supported secure hosting, domain, HTTPS and production monitoring. Enable checkout/indexing only after signoff.

See `LAUNCH_READINESS.md` for the actionable owner checklist.

## Later improvements (not required for a first safe launch)
- Authentic verified customer reviews, promotions, loyalty and analytics dashboards.
- Carrier API and SMS integration, automated returns/refunds, more precise garment fit finder.
- International taxation/currency and mobile application APIs as business demand grows.
