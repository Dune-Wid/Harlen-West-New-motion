# Start HARLEN WEST on Windows (VS Code)

1. Extract `HARLEN_WEST_Full_Commerce_Release.zip`. Keep the old project untouched as a backup.
2. Open `HARLEN_WEST_Full_Commerce_Release` in VS Code (File > Open Folder).
3. Copy only your old `.env.local` into this folder, then add the new `SUPABASE_SECRET_KEY` and **keep `HW_ENABLE_CHECKOUT=false`**. See `.env.example`.
4. In Supabase Dashboard > SQL Editor, back up your database, then run the single new migration `supabase/migrations/20261117000100_harlen_west_commerce.sql`. Do not rerun old seed files.
5. Run SQL verification `supabase/verification/commerce_release_checks.sql` and read results.
6. In the VS Code terminal run:

```powershell
npm install
npm test
npm run verify:release
npm run typecheck
npm run lint
npm run build
npm run dev
```

7. Browse http://localhost:3000 and http://localhost:3000/admin. Sign in with your existing Owner account.
8. Check `/admin/catalog` > product > Photography, `/admin/inventory` > Manage, `/admin/orders`, `/admin/team`, `/admin/settings`.
9. Before testing COD checkout, put temporary stock on one SKU and set a **test** delivery fee. Change `HW_ENABLE_CHECKOUT=true` for staging testing, restart, and test `/checkout` with **non-real** customer data. Then turn it OFF again.
10. For a real launch, follow `docs/LAUNCH_READINESS.md`. A real domain, shipping and returns policy, product photography, merchant approvals, rate limiting and independent security review are still required.

**Do not share:** your `.env.local`, database password, secret key, payment secret or customer contact information.
