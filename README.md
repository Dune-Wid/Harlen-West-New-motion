# HARLEN WEST — Launch Configuration RC3 (17 November 2026)

**Read first:** [`docs/LAUNCH_RC3_HANDOFF.md`](docs/LAUNCH_RC3_HANDOFF.md).

The owner-selected plan is **COD + PayHere**, **Sri Lanka islandwide**, with shipping fee, real photographs, domain and final customer policies still pending. Checkout and PayHere are intentionally **OFF** until all approval gates and real-world integration tests are completed.

The new additive migration is `supabase/migrations/20261117000400_harlen_west_launch_gates.sql` (run only after all prior migrations). Existing Supabase records are not replaced.

---

# HARLEN WEST — Complete Website & Administration (Release Candidate)

Custom premium menswear e-commerce built with **Next.js 16, React 19, TypeScript, Tailwind CSS and Supabase (PostgreSQL, Auth and Storage)**. Based on the approved HARLEN WEST visual direction; this bundle replaces all earlier numbered patch folders.

**Status:** A development/staging **release candidate**. Production launch requires real products, verified shipping and return policies, stock counts, public domain, payment approval, rate limiting, live API testing and security review. **Checkout and SEO indexing are OFF by default.** See `docs/LAUNCH_READINESS.md`.

## What is implemented
- Cinema-led homepage, distinct Office/Smart Casual/Weekend collections, responsive shop and product details.
- User search, filters, wishlist, three-product comparison, fit-style assistance, shopping bag and guest checkout.
- Staff login, roles, product drafts/publishing, colours/sizes/SKUs, stock adjustments/history, product image uploads, staff management, shipping settings, order dashboard and fulfilment transitions.
- Server-verified price/variant checkout, PostgreSQL stock reservation and idempotency, COD order creation, private order status, PayHere hosted API integration with signed callback, optional order emails.
- `public/images/` contains **concept and placeholder assets** until a real HARLEN WEST photoshoot is supplied.

## Windows + VS Code — First run
1. Keep your previous project folder as a backup. Extract this ZIP to a new folder `HARLEN_WEST_Full_Commerce_Release`.
2. Install **Node.js 22 LTS or newer**. Open the new folder using **VS Code → File → Open Folder**. In the VS Code terminal run:

```powershell
npm install
npm test
npm run verify:release
npm run typecheck
npm run build
npm run dev
```

3. Visit `http://localhost:3000` and `http://localhost:3000/admin/login`.
4. When `npm run dev` is running, do **not** also start `npm start` on port 3000. For optimized production-mode testing, stop the dev server (`Ctrl + C`), then run `npm run build` and `npm start`.

## Existing Supabase users (important)
**Do not rerun the old seed, nor the old 3A/3B/3C migrations.** Your real Supabase records are already stored in your account, independent of local project files. Use the **same existing `.env.local`** from the old working project (copy it manually into the new root; don't share it).

There are **three new additive SQL migrations** (apply in order):

`supabase/migrations/20261117000100_harlen_west_commerce.sql`

`supabase/migrations/20261117000200_harlen_west_policy_content.sql`

`supabase/migrations/20261117000300_harlen_west_team_access.sql`

Before applying them, back up the database. In **Supabase Dashboard → SQL Editor → New query**, paste and run each migration **in the listed order** in your **development** project. These create product media, settings, owner-editable policy content, order checkout routines, staff policies and stock-safe order handling. **Do not execute it before the earlier inventory migrations**. Then run `supabase/verification/commerce_release_checks.sql` and review its results.

### Environment file
Add these to `.env.local` (template `.env.example`):

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_YOUR_KEY
HW_CATALOG_SOURCE=supabase
SUPABASE_SECRET_KEY=YOUR_SERVER_SIDE_SECRET_KEY
HW_ENABLE_CHECKOUT=false
HW_ENABLE_PAYHERE=false
HW_ENABLE_INDEXING=false
```

Obtain the **server-only secret key** from the Supabase API keys dashboard. Never use a `NEXT_PUBLIC_` prefix for it, commit it, or share it. Without it, the admin authentication/catalogue still work, but checkout, settings and staff invites are unavailable.

### Admin routes
- `/admin` — summary dashboard
- `/admin/catalog` — products / variants / publishing
- `/admin/catalog/[id]` — edit product and upload images
- `/admin/inventory` — SKU stock adjustments and audit history
- `/admin/orders` — private orders / fulfilment
- `/admin/team` — owner-only invites and staff roles
- `/admin/settings` — delivery charges and public contact

### Customer routes
- `/` — cinematic homepage
- `/shop` and `/shop/[slug]` — collections and product purchasing
- `/collections/office` etc. — occasion discovery
- `/wishlist` and `/compare` — saving and comparison
- `/bag`, `/checkout`, `/order/confirmation` — purchase journey
- `/fit-guide`, `/about`, `/contact`, `/shipping`, `/returns`, `/privacy`, `/terms`

### Test checkout (DEVELOPMENT ONLY)
1. Ensure the new migration succeeds, test SQL policies and create a real staff user.
2. In `/admin/inventory` add test stock to selected SKUs and note the exact values.
3. In `/admin/settings` set your **test** delivery fee and free-shipping threshold.
4. In `.env.local`, set `HW_ENABLE_CHECKOUT=true`, restart the server and open `/checkout`.
5. Create **Cash on Delivery test order** using a development phone/address/email. Stock should become reserved; admin `/admin/orders` should show it. Confirm → fulfilling → shipped deducts physical stock and ends the reservation; cancelling before shipping releases it.
6. Set `HW_ENABLE_CHECKOUT=false` again after testing. **Never perform this test against production inventory**.

### Card payments / PayHere
Only activate after merchant approval and a publicly accessible HTTPS URL:

```env
HW_ENABLE_CHECKOUT=true
HW_ENABLE_PAYHERE=true
PAYHERE_MERCHANT_ID=your_merchant_id
PAYHERE_MERCHANT_SECRET=your_approved_domain_secret
PAYHERE_SANDBOX=true
NEXT_PUBLIC_SITE_URL=https://YOUR_PUBLIC_DOMAIN
```

PayHere callbacks **cannot reach localhost**. The `notify_url` must be a public HTTPS endpoint. The return page never marks a payment successful on its own. See [PayHere official Checkout API](https://support.payhere.lk/api-%26-mobile-sdk/checkout-api). Before live mode, implement automatic expiry/reconciliation for abandoned PayHere orders and verify refunds/chargebacks.

### Optional order email
Configure an approved, verified domain and `RESEND_API_KEY`, `HW_EMAIL_FROM`. Without these, orders remain saved and no confirmation email is sent. Test provider limits and delivery separately.

## Why don't I see orders or product photos immediately?
Because your previous project has zero demo stock and did not have live orders. The new admin sections become useful after applying the new migration, providing inventory, uploading product photos and enabling **staging** checkout. They don't invent sales, contact details or product claims.

## Troubleshooting
- **Can't see products:** check `HW_CATALOG_SOURCE=supabase` and URL/publishable key, then verify 3A–3C migrations, RLS and product publication.
- **Photos won't upload:** check migration, Storage bucket `harlen-product-media` and staff role. Only JPEG/PNG/WebP under 8 MB.
- **Checkout disabled:** intentional until `HW_ENABLE_CHECKOUT=true`; also requires server secret key and successful SQL migration.
- **Order rejected:** no real available stock, missing valid size/variant, or delivery/customer details invalid.
- **Supabase code `42703`:** missing database column — verify you applied SQL in the correct project. Do not create ad hoc columns without reading migration.
- **Login restricted:** Supabase Auth user must have a matching `staff_members` record.
- **Build fails:** run `npm install` and `npm run typecheck`, copy terminal errors. This bundle has no `node_modules`; it downloads dependencies on your computer. npm access was unavailable in the build environment; the full production build needs to be run locally.
- **Changing brand graphics:** use `public/brand` approved art. Monogram remains provisional.

## Backup, rollback and data safety
- Keep a copy of the prior project. This ZIP contains **no `.env.local`** or production secrets.
- Database migration is **additive**. It does not reset inventory, products, order history or staff accounts.
- For urgent stop: set `HW_ENABLE_CHECKOUT=false` and `HW_ENABLE_PAYHERE=false`, redeploy; optional privileged SQL in `supabase/rollback/20261117000100_disable_commerce.sql` prevents new order RPCs while retaining existing data. **Avoid revoking PayHere callbacks while live payments are pending** — reconcile first.
- Never delete a Supabase project to undo a local code change. Restore code from Git or your backup folder.

## Verification completed during packaging
- Existing + new source tests, TypeScript/TSX syntax parsing, source/reference check, CSS parser, image asset checks and project structure.
- **Not independently verified in this environment:** full `npm run build`, real Supabase SQL execution, live order payment callbacks, staging browser walkthrough, production load/security tests, email deliverability.

**Recommended deployment workflow:** commit this to a private Git repository (excluding secrets), run CI/tests, deploy staging on a compatible Next.js/Node host, validate your Supabase policies and real customer workflows, then launch only after the readiness checklist passes.


## Final handoff and business decisions
Read **`docs/COMPLETION_AND_HANDOFF.md`** before deployment. Store policies are editable in **`/admin/settings`** and remain unpublished until supplied by the owner. Checkout is now gated by those policy fields, admin contact email and the server launch switch. Uploaded product photographs replace concept photos in the PDP gallery. Never describe this release candidate as fully production-verified without completing live merchant, security and mobile tests.
