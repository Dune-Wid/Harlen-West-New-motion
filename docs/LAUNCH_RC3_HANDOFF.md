# HARLEN WEST — Launch configuration RC3 (17 November 2026)

## Decisions carried into this release
- Payment methods planned: **Cash on Delivery + PayHere**.
- Delivery coverage planned: **all Sri Lankan districts**.
- Delivery fee: **NOT DECIDED; do not treat the initial database default 0 as free shipping**.
- Production product photography: **not yet available**.
- Custom website domain: **not yet selected**.
- Support contact and business policies: **not yet approved**.

## What changed in code
1. The checkout form now offers the 25 Sri Lankan districts and validates them server-side.
2. A new owner-only launch status panel in `/admin/settings` displays blockers.
3. Launch readiness requires explicit owner confirmation of shipping, policies, physical inventory and authentic product photography.
4. Checkout API and server-rendered checkout page use the SAME readiness checks. If any check fails, checkout stays disabled.
5. Until the shipping fee is approved, the checkout preview says **To be confirmed**, never **Free**.
6. No merchant credentials, customer addresses or database data are shipped in this project.
7. Four editable policy draft templates are provided in `docs/policy-drafts/` as starting points, **not as legal advice or ready-to-publish terms**.

## Windows installation
1. KEEP your previous project folder as a backup.
2. Extract this project into a new directory; open that folder in VS Code.
3. Copy `.env.local` from the last working project (do not upload/share this file).
4. Keep `HW_ENABLE_CHECKOUT=false`, `HW_ENABLE_PAYHERE=false`, `HW_ENABLE_INDEXING=false`.
5. Run in VS Code terminal at the folder containing `package.json`:

```powershell
npm install
npm test
npm run verify:release
npm run typecheck
npm run build
npm run dev
```

6. Supabase Dashboard > SQL Editor: back up the database and run **only** `supabase/migrations/20261117000400_harlen_west_launch_gates.sql` (assuming earlier commerce migrations were successfully applied).
7. Run `supabase/verification/launch_rc3_checks.sql` and verify both planned settings plus six columns.
8. Visit `http://localhost:3000/admin/settings`. Sign in as Owner; review the launch gate panel.
9. Save real shipping fee, valid support details and approved policies later. Leave approval boxes unchecked until they are genuinely true.
10. To roll back the new approval flags without deleting records, run `supabase/rollback/20261117000400_disable_launch.sql` and restore your previous project folder; keep checkout OFF.

**If your last working database has NOT received migrations 20261117000100 through 00300, apply those in order first in a separate development/staging project. Do not rerun old demo seed scripts.**

## Integration-test matrix (manual; never use live funds for initial tests)

| Area | Test | Expected | Status |
| --- | --- | --- | --- |
| Default release | Open `/checkout` without flags | Button disabled; delivery `To be confirmed` | To verify locally |
| Migration | Check `store_settings` columns | All launch confirmation flags false | To verify in Supabase |
| Admin | Sign in as Owner and open `/admin/settings` | Readiness blockers listed | To verify in Supabase |
| Permissions | Sign in as regular user / fulfilment | Cannot change Owner settings | To verify in Supabase |
| COD blocked | `HW_ENABLE_CHECKOUT=false`, attempt POST | 503, no order or reservation | To verify in staging |
| PayHere blocked | `HW_ENABLE_PAYHERE=false`, attempt card checkout | Rejected; no payment initiated | To verify in staging |
| Shipping | Try fee 0 without approval | Still blocked | Unit-tested; live verify pending |
| Shipping | Approve a verified LKR rate | Rate reflected; no activation without other approvals | To verify in staging |
| Product state | No inventory or only demo photography | Checkout remains disabled | Unit-tested; live verify pending |
| Stock race | 2 buyers order last 1 unit | At most one order/reservation succeeds | To verify in staging |
| COD order | Use full configured staging store, test order | Idempotent order + stock reservation | To verify in staging |
| Cancel COD | Cancel before fulfilment | Reserved units released | To verify in staging |
| PayHere sandbox | Approved merchant, public HTTPS endpoint | Signed success marks paid; return alone never pays | To verify with PayHere |
| Tampered payment | Wrong MD5, merchant, amount | Callback refused; order unchanged | Local pure tests; live verify pending |
| Retry | Send same signed callback twice | No double settlement/release | To verify in staging |
| Reservation expiry | Abandoned PayHere payment | Reservation eventually cancelled by scheduled process | **Not yet implemented; launch blocker** |
| Abuse | Test scripted repeated anonymous order attempts | Rate limit/bot protection active | **Not yet implemented; launch blocker** |

## Payment go-live precautions
- PayHere's Checkout API uses a hosted payment page and requires a domain-specific Merchant Secret and public `notify_url`. Official doc: https://support.payhere.lk/api-%26-mobile-sdk/checkout-api
- Do not set production merchant credentials until your domain is approved.
- Do not accept browser `return_url` as proof of payment. Rely on signed notification and matching order/amount.
- Reservation expiry, reconciliation, rate limiting, hosted deployment and database backups need production work and real tests before launch.
- `HW_ENABLE_CHECKOUT` and `HW_ENABLE_PAYHERE` are environmental *opt-ins* only; database readiness gates add another layer. **Never turn them on to test this patch.**

## Policy review
Review the four draft templates in `docs/policy-drafts`. Confirm the legal business name, business and return address, customer service email and WhatsApp, delivery courier/cost/timeframes, order cancellation policy, eligible returns, faulty-item handling, data processor list, retention schedule, and any marketing/cookie practices. Get local legal/compliance review before publication.

The Sri Lankan DPA publishes current PDPA guidance and commencement notices at https://www.dpa.gov.lk/guidelines. The provisions and their commencement dates may change, so don't assume a generic privacy template is automatically compliant.

## What was tested vs not tested
- This release includes local pure-unit tests for shipping gate logic, district validation and PayHere MD5 notification signatures.
- No real PayHere account, live customer checkout, Supabase project or merchant-hosted callback is available in this build environment.
- A source-level build/test is NOT evidence of production security or end-to-end operation.
