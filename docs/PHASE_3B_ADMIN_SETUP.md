# HARLEN WEST — Phase 3B: Secure Admin Foundation

**Scope:** Supabase Auth staff sign-in, server-enforced role checks, protected admin dashboard, published catalogue preview, and operations placeholders. **Not included:** product writes, stock editing, orders, payment processing, team invites, or production deployment.

## 0 — Requirements
- HARLEN WEST **Studio Release** with **Phase 3A Supabase patch applied** and working.
- Next.js **16**, Node.js 20.9+ (Node.js 22 LTS recommended), VS Code on Windows.
- `.env.local` already has `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `HW_CATALOG_SOURCE=supabase`.
- Access to your **own Supabase project** in its Dashboard.

### Safety first

Make a normal backup of your project (or commit it to Git) before patching. The installer creates a timestamped backup of any files it modifies. Do not put the database password, service-role key, PayHere credentials, or staff password in VS Code code files or in chat. The public *publishable* key is normal; database Row Level Security is the security boundary.

## 1 — Install in VS Code (Windows PowerShell)

1. Stop `npm run dev` with `Ctrl+C`.
2. Extract the supplied zip. Copy the **`hw-admin-phase3b`** folder into your existing **`HARLEN_WEST_Studio_Release`** project folder (beside `package.json`).
3. Open **Terminal → New Terminal** at the project root.
4. Run:

```powershell
node hw-admin-phase3b/apply.mjs
npm install
npm test
npm run typecheck
npm run build
```

If `npm run build` is successful, run:

```powershell
npm run dev
```

**Important:** Don't run the `npm install` or script inside `hw-admin-phase3b`. Run it in the project folder containing `package.json`. The patch edits `package.json` to add `@supabase/ssr` and `server-only`.

The installer intentionally refuses to replace existing admin/proxy files if it detects a different admin system. It does not modify the storefront design files.

## 2 — Apply the Supabase migration

1. Visit https://supabase.com/dashboard and select **HARLEN WEST Development**.
2. Go to **SQL Editor → New query**.
3. Open **`supabase/migrations/20261102000200_harlen_west_admin_rls.sql`** in VS Code.
4. Copy and run its entire contents in your *development* Supabase project.
5. Verify `public.staff_members` has **RLS enabled**. This new policy only lets authenticated users **read their own membership**. Anonymous users can't read it. Nobody gets browser-side staff-write access.

**This SQL can be rerun safely in the development project, but record which migration you've applied.** Do not reapply the Phase 3A migration/seed on your live database.

## 3 — Add your first administrator (one-time manual action)

You must grant yourself staff membership **out-of-band**. The website has **no public registration or staff invitation endpoint**.

1. In Supabase, open **Authentication → Users**.
2. Create a new test user with **Add user → Create new user**, or use an existing Auth user you control. Use an email you can access and a strong unique password. Ensure that the user is confirmed (either auto-confirm from Dashboard if suitable, or follow the confirmation email).
3. Go to **SQL Editor → New query** and check the email and ID:

```sql
select id, email, email_confirmed_at from auth.users
where email = 'REPLACE_WITH_YOUR_OWN_EMAIL';
```

4. Once you confirm it's the correct Auth user, **replace the email** in this statement and run:

```sql
insert into public.staff_members (user_id, role)
select id, 'owner'
from auth.users
where email = 'REPLACE_WITH_YOUR_OWN_EMAIL'
  and email_confirmed_at is not null
on conflict (user_id) do nothing;
```

5. Verify staff membership is present:

```sql
select u.email, s.role, s.created_at
from public.staff_members s
join auth.users u on u.id = s.user_id
where u.email = 'REPLACE_WITH_YOUR_OWN_EMAIL';
```

If no row appears: check the email and confirmation status. **Never change RLS to make this work**. Manual SQL Editor runs with administrative database permissions; browser sessions do not.

For future test staff you may use `'manager'` and `'fulfilment'` roles. Do not enroll strangers and do not expose the administrative user creation workflow in frontend JavaScript. Passwords should not be stored in `staff_members`.

## 4 — Log into the admin dashboard

1. From your development server, open http://localhost:3000/admin/login.
2. Enter the email/password belonging to the **Supabase Authentication user** you just enrolled.
3. On successful authentication, you're redirected to http://localhost:3000/admin.
4. The dashboard displays the verified role. `owner` can view **Overview, Catalogue, Operations, Team access, Account**.

Roles for this release:

| Role | Admin dashboard | Catalogue preview | Operations placeholder | Team access | Edit stock/orders/roles |
|---|---|---|---|---|---|
| Owner | Yes | Yes | Yes | Yes | **No** (not implemented) |
| Manager | Yes | Yes | Yes | No | **No** |
| Fulfilment | Yes | No | Yes | No | **No** |
| Unenrolled Auth user | No | No | No | No | No |
| Visitor | No | No | No | No | No |

Both the **protected layout** and **individual restricted pages** call server-side authorization. Hiding a link is never the only safeguard.

## 5 — Security verification checklist

- [ ] **Anonymous:** sign out, open `/admin`; it redirects to `/admin/login`.
- [ ] **Bad password:** login fails; no admin access.
- [ ] **Authenticated, not staff:** login refuses access; do not get any dashboard data.
- [ ] **Owner:** dashboard, catalogue and `/admin/team` work.
- [ ] **Manager:** `/admin/catalog` works; visiting `/admin/team` directly fails.
- [ ] **Fulfilment:** `/admin/operations` works; visiting `/admin/catalog` and `/admin/team` directly fails.
- [ ] **Role revoked:** remove a test user's row from `staff_members` in SQL Editor; they immediately lose admin access on their next server request.
- [ ] **Sign out:** use the sidebar Sign out button; revisit `/admin` and confirm login is required.
- [ ] **RLS:** authenticated sessions can only select their own `staff_members` row; unauthenticated sessions cannot select anyone's membership.
- [ ] **No writes:** there is no browser-side product, order, stock or role editing. Existing private tables must remain private.
- [ ] **No secrets:** no service-role/secret key in `NEXT_PUBLIC_*`, GitHub, browser or chat.
- [ ] **Production build:** run `npm run build` locally and resolve any compiler/runtime failures before deployment.

### Optional role test in SQL Editor

To change the role of *your own test account* while testing, use SQL Editor:

```sql
update public.staff_members set role = 'manager'
where user_id = (select id from auth.users where email = 'REPLACE_WITH_TEST_EMAIL');
```

Restore `'owner'` once done. In a shared project, use separate test accounts rather than changing your only owner role.

## 6 — Troubleshooting

**Admin login rejects correct credentials:** confirm the user is in Supabase **Authentication → Users**, email is confirmed, and the user ID matches `staff_members.user_id`. Phase 3A's `.env.local` project URL/key must point to the *same* project.

**`/admin` redirects back to login:** ensure migration and staff enrollment succeeded. Restart `npm run dev`. If cookies are being blocked by a browser extension, test in a normal browser profile.

**`staff_members` permission denied:** run the Phase 3B migration in Supabase SQL Editor. Do **not** turn RLS off.

**`@supabase/ssr` module missing:** run `npm install` from the project root and restart the editor's TypeScript server if needed.

**`server-only` cannot resolve:** run `npm install` and confirm the `package.json` dependency was applied.

**Dashboard says DEMO:** `HW_CATALOG_SOURCE=demo`. Use `supabase` in `.env.local` and restart the dev server to display the actual published catalogue.

**Compile failure or customized project:** save a copy of the VS Code error output and of the affected source file. Don't overwrite your working website with a new project.

## 7 — Production requirements (not complete yet)

Phase 3B provides a **secure foundation**, not a production-reviewed admin system. Before accepting real customer data or payments, add Supabase Auth abuse protection/MFA where appropriate, security monitoring, administrative audit logs, automated RLS authorization tests against a real development database, backups and restore drills, HTTPS-only deployment, and carefully designed write policies. Verify any future privileged API or Server Action independently checks user identity **and current role** before operating. See Supabase's official SSR, authentication and RLS docs for the latest guidance.

## 8 — Next phase

**Phase 3C:** Owner/manager-only product create/edit/publish flows, storage policies for product photos, variant and stock edits with server-side validation and audit logs. None of those write operations exist in this patch.
