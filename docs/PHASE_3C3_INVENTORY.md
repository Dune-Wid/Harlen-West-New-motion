# HARLEN WEST — Phase 3C.3 Inventory Control

This is an **incremental inventory feature**, not a rebuild. It does not alter the storefront design, order data, or payment configuration. All demo stock defaults to **zero**, never an invented quantity. 

## Order of operations
1. Stop Next.js (`Ctrl+C`). Back up your entire project and export a Supabase database backup/schema snapshot if available before running a new migration.
2. Unzip the delivered patch and place the **`hw-inventory-phase3c3`** folder alongside your project's `package.json`.
3. From the existing `HARLEN_WEST_Studio_Release` directory in VS Code Terminal, run `node hw-inventory-phase3c3/apply.mjs`.
4. Open Supabase **SQL Editor → New query**, paste and run `supabase/migrations/20261104000100_harlen_west_inventory.sql` on your **development** project. Do not run it on production without reviewing changes, backups and a staging test.
5. Run `supabase/verification/phase3c3_inventory_checks.sql` in SQL Editor. All `installed` flags should be `true`; all negative/violation counts should be 0.
6. Run `npm test`, `npm run typecheck`, `npm run build`. **Stop and share the exact error** if a command fails.
7. Start with `npm run dev`, sign in as Owner or Manager, and visit `http://localhost:3000/admin/inventory`.
8. Click **MANAGE** on a SKU. Try a safe test addition (+5 with reason 'Stock received'), check history, then subtract the 5 to restore the original amount. No inventory values are manufactured or seeded by the migration.

## What you can do
- Search stock by product name, slug, colour, size or SKU.
- See on hand, reserved, available (= on hand − reserved), low stock and out-of-stock indicators.
- Adjust on-hand quantities by signed integers with reason and optional reference.
- Update SKU-specific low-stock thresholds (**Owner/Manager only**).
- Review the latest 50 append-only history events, including actor and timestamp.

## Stock safety and permissions
- The browser uses the **publishable** Supabase key and authenticated cookies. No service-role or secret key is needed or allowed in the browser.
- Protected Next.js server actions **reverify** Supabase Auth and live membership every time.
- PostgreSQL private `SECURITY DEFINER` routines validate roles again, use `search_path=''`, serialize each SKU with `SELECT ... FOR UPDATE`, and write stock + history in a single transaction.
- Public RPC wrappers are **SECURITY INVOKER** and grant execution to `authenticated`, not `anon`. The `private` schema should **not** be included among your Supabase API Exposed schemas.
- Tables use RLS and limited grants: staff can read inventory and the ledger, but cannot alter these tables directly.
- Stock cannot drop below reserved quantity, and repeat submissions with the *same request ID* are idempotent.
- Low-stock thresholds apply to **available** inventory. Threshold `0` means only zero available triggers an alert.
- Admin UI currently shows at most 1000 SKUs and the latest 50 history events. Add pagination before scaling beyond this.
- No live checkout, automatic purchase reservations, courier updates, emailing, or checkout stock deductions yet. These need separately verified transaction workflows.

## Test checklist (in development only)
- Owner can add and remove stock and update a threshold.
- Manager can add and remove stock and update a threshold.
- Fulfilment can adjust stock but **cannot** update a threshold.
- A normal authenticated customer cannot view inventory or invoke the adjustment RPC.
- Anonymous requests cannot read inventory or execute stock RPC.
- An invalid negative adjustment does not change stock **or** create a ledger entry.
- Retried submission with the same `request_id` does not modify stock twice.
- Removing a user's staff membership immediately revokes their ability to adjust inventory.
- Verify both publishable-key session and denied nonstaff cases with browser/REST tests in the actual Supabase project; static source tests are not a replacement for these checks.

## Rollback
### App files
Stop the server and run `node hw-inventory-phase3c3/rollback.mjs`. It will refuse to overwrite files that have changed since installation. All backups are under `.hw-backups/`.

### Database permissions (optional)
If you need to **disable inventory RPC access**, run `docs/PHASE_3C3_OPTIONAL_PERMISSION_ROLLBACK.sql` in Supabase SQL Editor. It revokes feature grants and removes inventory read policies **without deleting stock, ledger history, or thresholds**. Do not drop the inventory tables or functions during rollback; data must survive.

## Button fix
`src/app/admin/inventory.css` now loads after `catalog-editor.css`. It overrides the higher-specificity `a { color: inherit }` styling so **ADD PRODUCT** remains white over navy before hover, on hover, and when keyboard-focused.

## Troubleshooting
- `42703`: a missing column; verify migration ran successfully.
- `42883` or `PGRST202`: inventory RPC function not installed or API schema cache stale.
- `42501`: insufficient role/grant, or your session is no longer staff.
- `23514`: change would violate stock invariants.
- If the catalogue is reachable but inventory errors, verify the new SELECT policies were applied and the `private` schema remains unexposed in Supabase API settings.
