# RC3 launch gates — current status (17 November 2026)

Your owner-selected payment plan is **COD and PayHere**, for **islandwide Sri Lanka**, with delivery charge **not yet confirmed**, product photos pending, domain pending and customer policies needing review.

**All four confirmation flags in new migration 20261117000400 initially default to false. Checkout and PayHere remain disabled in `.env.example`.**

To review live readiness, sign in as Owner and open `/admin/settings` once all migrations are applied. Use `docs/LAUNCH_RC3_HANDOFF.md` for commands, verification and security requirements.

---

# HARLEN WEST — Launch Readiness (Owner Checklist)

## What this release provides
- Responsive premium storefront, cinematic homepage, Shop, product pages and fit guidance.
- Search suggestions, filters, wishlist, comparison, shopping bag and guest checkout interface.
- Supabase Auth + staff roles; product/colour/size/SKU editor; stock adjustments and audit history.
- Public image bucket with staff-only upload and gallery manager.
- Private orders table, stock reservation and server-verified pricing via PostgreSQL RPC.
- Cash on Delivery flow behind an **explicit OFF-by-default switch**.
- PayHere hosted checkout and verified callback **optional**; not live until approved and tested.
- Optional Resend order emails requiring verified sending domain.
- Order statuses: pending > confirmed > fulfilling > shipped > delivered, or cancellation (before shipping).

## Essential business information you must approve
1. Registered business name and customer support contact email / WhatsApp number.
2. Actual sizes (garment-level centimetres/inches), fabric composition, care instructions, fit and collar measurements for every SKU.
3. Real inventory per SKU and authentic product photography with rights to use.
4. Delivery coverage, actual courier(s), LKR shipping charge, free-shipping threshold and delivery-time claims.
5. Return/exchange window, conditions, defective goods handling, cancellation/refund procedure, and consumer-law review.
6. Working public HTTPS domain, backup/monitoring plan and a merchant-approved PayHere integration if accepting cards.
7. Privacy notice (retention, processing, cookies, processors), terms of purchase and accessibility review.
8. Legal, tax and invoicing requirements determined with your local advisor.

## Production security gate (REQUIRED)
- [ ] Run full local `npm test`, `npm run typecheck`, `npm run build`, `npm run lint`; resolve all failures.
- [ ] Use current patched Next.js; verify advisories again before launch.
- [ ] Apply all SQL migrations in order to a **separate staging** Supabase project first.
- [ ] Verify storage policies and database Row Level Security with anon/guest/staff test accounts.
- [ ] Attempt unauthorized product, media, order and inventory changes. Every attempt must be denied.
- [ ] Confirm one real owner remains; test staff invitation and deactivation workflow.
- [ ] Backup and restore Supabase database and Storage; free plans may have backup/availability limits.
- [ ] Ensure `SUPABASE_SECRET_KEY`, `PAYHERE_MERCHANT_SECRET` and `RESEND_API_KEY` are server-only and not exposed in browser bundles, public repos, error logs or screenshot shares.
- [ ] Configure network-level rate limits / bot protection and a CAPTCHA or equivalent for unauthenticated order creation.
- [ ] Test idempotent double-submit and two simultaneous buyers of the last SKU; no duplicate orders/oversell.
- [ ] Test valid/invalid PayHere signatures, amount mismatch, retries, pending, fail, cancel, chargeback, late success; reconcile with merchant account.
- [ ] Verify return URL cannot mark order paid without a signed callback.
- [ ] Set a documented expiry/cancellation schedule for abandoned online-payment reservations before offering PayHere publicly.
- [ ] Test COD delivery fee, free shipping, cancelled orders releasing reserved stock, shipped orders consuming stock.
- [ ] Verify order confirmation and support email provider domain; monitor failures/retries.
- [ ] Complete mobile, tablet, 16:10 and desktop visual checks with actual browser devices. Check first-load animation and reduced motion.
- [ ] Verify cookies/privacy disclosures, accessibility, SEO, performance, image compression and analytics.
- [ ] Replace all concept text and placeholder claims. Do not publish fake reviews.
- [ ] Choose a production hosting plan with a reliable Node runtime, backups and uptime strategy; verify deployment compatibility.
- [ ] Only after these pass: set `HW_ENABLE_CHECKOUT=true`, optionally `HW_ENABLE_PAYHERE=true` with approved public URL, and `HW_ENABLE_INDEXING=true`.

## Open issues before a live launch
This is a **functional release candidate**, not a merchant-approved live store. Live PayHere requires public HTTPS merchant approval and cannot be tested fully on localhost. Rates, legal policies, real measurements, courier integration, reconciliation/expiry jobs, email sender approval and independent security reviews are not supplied by the code. It is not safe to call the site 100% launched until these are completed.

## Where to update policies
- Delivery: `src/app/shipping/page.tsx`
- Returns/exchanges: `src/app/returns/page.tsx`
- Privacy: `src/app/privacy/page.tsx`
- Terms: `src/app/terms/page.tsx`
- Contact: `src/app/contact/page.tsx`
- Store delivery price/contact: `/admin/settings`
- Actual product sizes/descriptions: `/admin/catalog`
- Product images: `/admin/catalog/[product-id]` (Media section)

Do not enable checkout until real customer-facing policies and verified inventory are in place.
