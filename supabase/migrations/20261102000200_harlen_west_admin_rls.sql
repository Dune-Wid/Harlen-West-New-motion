-- HARLEN WEST Phase 3B: strictly scoped staff membership lookup.
-- Requires Phase 3A migration and existing public.staff_members table.
-- Run ONCE in Supabase SQL Editor as the project administrator.
-- This does not enable product/stock/order writes.
begin;

alter table public.staff_members enable row level security;

-- The Phase 3A migration removed grants from anon/authenticated.
-- Restore authenticated SELECT, then restrict row visibility to the caller.
revoke all on table public.staff_members from anon, authenticated;
grant select on table public.staff_members to authenticated;

drop policy if exists "Staff may read only own membership" on public.staff_members;
create policy "Staff may read only own membership"
on public.staff_members
for select
to authenticated
using (user_id = (select auth.uid()));

-- Explicitly keep these private tables closed (no grants, no policies):
revoke all on table public.inventory_levels, public.orders, public.order_items
from anon, authenticated;

commit;

-- Initial owner enrollment is MANUAL in SQL Editor, never in browser code.
-- After you create an Auth user, insert their auth.users.id into staff_members.
-- See docs/PHASE_3B_ADMIN_SETUP.md for the exact safe workflow.
