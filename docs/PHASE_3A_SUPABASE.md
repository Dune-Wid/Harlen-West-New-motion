# HARLEN WEST — Phase 3A Supabase Setup (Windows)

## Scope
This update establishes a real schema and read-only product catalogue integration.
It is **not** a production checkout, inventory reservation system, or admin dashboard.
Existing shopping bag and wishlist remain demo-based until Phase 3B.

## 1. Create your free project
1. Open https://supabase.com/dashboard and sign in.
2. Create a project named `HARLEN WEST Development` under your own organization.
3. Choose a region close to your customers and save the database password in a password manager.
4. Wait until the project is ready.

## 2. Create the schema
In Supabase Dashboard → SQL Editor → New query, paste and run:

`supabase/migrations/20261102000100_harlen_west_catalog.sql`

Then, only in this **development** project, run:

`supabase/demo_seed.sql`

Do not run demo_seed.sql in a production project.

## 3. Add the safe public configuration
From Supabase → **Connect** or **Settings → API Keys**, get:
- Project URL (`https://...supabase.co`)
- Publishable key (`sb_publishable_...`)

In the HARLEN WEST project, make `.env.local` (same directory as `package.json`):

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key_here
HW_CATALOG_SOURCE=supabase
```

Never place the database password, Supabase secret/service-role key, or PayHere credentials in a `NEXT_PUBLIC_` variable, the chat, or version control.
The publishable key is intentionally public; Row Level Security protects private tables.

## 4. Run and verify
In VS Code terminal, from your HARLEN WEST project folder:

```powershell
npm install
npm run dev
```

Visit http://localhost:3000/shop and click a shirt. The 12 demo products now originate from Supabase rather than `src/lib/catalog.ts`.
If the shop is empty, review whether the migration/seed succeeded. If there is a server error, check `.env.local` and the server terminal.

To temporarily return to the **original local demo catalogue**, set:
`HW_CATALOG_SOURCE=demo` and restart `npm run dev`.

## 5. Security checks
The migration deliberately grants the anon role SELECT only on published products, colours and active variants.
It does NOT grant browser access to orders, inventory, staff, or customer information.
In Supabase Table Editor, check `products`, `product_colorways`, `product_variants`, `inventory_levels`, `orders`, `order_items` and `staff_members` all have RLS enabled.
**Never** expose a secret key to the customer browser.

## Future work
- Phase 3B: Secure staff sign-in, admin role permissions, product and inventory management.
- Phase 4: Server-only stock reservation and verified guest checkout.
- Phase 5: Payment gateway, order notifications, fulfilment and testing.

## Versioning
SQL migration is saved locally in `supabase/migrations` so it can later be managed using the Supabase CLI (`supabase db push`).
Do not apply the same migration through CLI after running it manually without reconciling migration history.
This first iteration uses the Dashboard SQL Editor to avoid requiring Docker or the CLI on Windows.
