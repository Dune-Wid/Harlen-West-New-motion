# HARLEN WEST — Phase 3C.1 / 3C.2

**Product CRUD, colourways, sizes, unique SKUs, draft/publish, and responsive administration.**

This patch builds on **Studio Release + Phase 3A + Phase 3B** and preserves the storefront design. Admin writes run as the signed-in staff user with Supabase RLS; no secret/service-role key is required or included.

## 1. Make a backup of your working project

Use Git or copy the project folder before installing. The patch installer also backs up every file it overwrites. Before applying the SQL migration to a production database, take a database backup. **Use your existing development Supabase project first.**

## 2. Install in Windows PowerShell (VS Code terminal)

1. Stop the local server using `Ctrl+C`.
2. Extract the ZIP and copy **`hw-catalog-phase3c`** into `HARLEN_WEST_Studio_Release` alongside `package.json`.
3. Ensure the terminal is in the existing project directory (`dir package.json`).
4. Run:

```powershell
node hw-catalog-phase3c/apply.mjs
npm test
npm run typecheck
npm run build
```

The installer expects Phase 3B's original admin catalogue and admin layout files. If you customized them, it **stops instead of overwriting** them. No npm package additions are necessary.

If `npm run build` fails, **do not apply production SQL or expose the admin publicly**. Fix compilation errors first.

## 3. Run the database migration

In your **development** Supabase dashboard:

1. SQL Editor → New query.
2. Open `supabase/migrations/20261102000300_harlen_west_catalog_admin.sql` in VS Code.
3. Copy it into SQL Editor and click **Run**.
4. Ensure the query succeeds without errors. This is an additive migration, preserving existing product, order and inventory data.
5. Run `supabase/verification/phase3c_catalog_checks.sql` in SQL Editor to inspect table grants, policies and records.

The migration adds `archived_at` to products, `is_active` to colourways, an automatic zero-stock row for newly created SKUs, a publishing guard and staff-only RLS policies for catalogue edits. It does **not** grant browser access to `inventory_levels`, `orders`, `order_items` or staff editing.

### SQL permission expectations

- `anon`: SELECT on public catalogue tables only; unpublished/archived products hidden by RLS, and no INSERT/UPDATE/DELETE grants.
- `authenticated` ordinary customer: SELECT published catalogue only; INSERT/UPDATE grants exist but RLS rejects changes without an owner/manager staff record.
- `owner`, `manager`: authenticated with verified staff row → SELECT all catalogue data and INSERT/UPDATE products, colours, sizes.
- `fulfilment`: no draft catalogue visibility or catalogue changes; its previous dashboard operations access is unchanged.
- **All browser users:** no DELETE grant, private stock and orders remain inaccessible.

**IMPORTANT:** SQL inspection checks grants and installed policies, but cannot substitute for live positive/negative RLS tests with real test users. Do the role tests below before deployment.

## 4. Launch the admin editor

```powershell
npm run dev
```

Visit `http://localhost:3000/admin/catalog` and log in with the verified **Owner** account used in Phase 3B.

- **Add product** → create a hidden draft with a stable slug, price, category and occasion tags.
- **Edit product** → save copy and pricing. The form detects an old/stale revision if another staff member edited it.
- **Colourway** → add name, hexadecimal swatch and an existing `/images/` photograph path.
- **Size/SKU** → add S, M, L, XL or XXL and a globally unique SKU. The database creates zero-stock inventory automatically.
- **Active switch** → uncheck Active and save to remove a colour or size from storefront selection without deleting it.
- **Publish** → allowed only when an active colour has an active size. **The stock is still zero; Phase 3D will add stock controls and live checkout.**
- **Unpublish** → converts a published product into a draft.
- **Archive** → hides the product but preserves it for potential future order history. Restore returns it as a draft.

### Demo data and photography

Prices, photos and existing 12 products/34 colours are still **illustrative** until replaced. Enter real stock only in the later inventory phase. Phase 3C.4 adds Supabase Storage uploads; for now, use one of the existing paths such as `/images/product-white.webp`.

### Actual shop behaviour

When `HW_CATALOG_SOURCE=supabase`, the public shop reads published, non-archived records. The admin owner/manager can read drafts via verified auth + RLS. A new product must have an **active colourway and active size** to appear in the shop.

If you use `HW_CATALOG_SOURCE=demo`, changes won't appear in the shop until you switch to `supabase`.

### Important scope boundaries

This phase is product CRUD **with safe soft deletion**: a product is archived rather than hard-deleted; variants and colours are deactivated rather than hard-deleted. This is intentional to prevent orphaned orders and stock records. **Stock quantities, image uploads, discounts, payment processing, checkout, and audit reporting are not implemented here.**

## 5. Security and acceptance checklist

Use two or three throwaway Supabase Auth accounts created in the **development** project and enrol roles using SQL Editor as done in Phase 3B. Never post emails, passwords, keys or access tokens in chat.

1. **Owner:** can create a draft, add a colour, add a SKU, edit a price and publish. Refresh `/shop` and verify it appears.
2. **Manager:** if enrolled, can edit the same catalogue items.
3. **Fulfilment:** can't load `/admin/catalog` and cannot call product-write server actions.
4. **Authenticated non-staff:** can't load `/admin` and can't write to catalogue using the publishable key.
5. **Anonymous:** only published, unarchived items appear through Supabase REST; direct insert/update attempts are rejected.
6. **Draft/archived:** after toggling, verify the public shop no longer displays it.
7. **SKU uniqueness:** attempting to create a duplicate SKU produces an error and leaves the original unchanged.
8. **Variant ownership:** request to edit a variant with an unrelated colour/product ID fails.
9. **Double editing:** open two tabs, change the product in one, then save stale data from the second; the second must warn rather than silently overwrite.
10. **Zero-stock:** verify a new variant receives `on_hand = 0` and `reserved = 0` in the private `inventory_levels` table (SQL Editor only).
11. **Build and browser:** `npm test`, `npm run typecheck`, `npm run build`; check desktop, 390px phone width and browser console for errors.
12. **Public storefront unchanged:** verify homepage, category cards, product selection, wishlist, and shopping bag visuals.

If any authorization check fails, **do not deploy**.

## 6. Rollback

### Code and UI rollback

Stop the dev server and run from the project root:

```powershell
node hw-catalog-phase3c/rollback.mjs
```

It checks hashes and restores overwritten files from the timestamped backup. It also removes new files installed by the patch. If a patch-installed file was edited later, rollback stops to protect those edits. Existing storefront files aren't touched.

### Database permission rollback (optional, manual)

The code rollback doesn't change your database. If you explicitly need to disable new editing permissions, run `docs/PHASE_3C_OPTIONAL_SQL_ROLLBACK.sql` in SQL Editor **after reviewing it**. It removes staff catalogue write policies and restores public read-only policies. It keeps all products, variants, SKUs, inventory, added columns and other business data. It does not erase new product records, unarchive products, or reverse price edits.

To re-enable the functionality later, rerun the Phase 3C migration only after reviewing the resulting policies and testing. SQL migrations are not a substitute for a regular database backup.
