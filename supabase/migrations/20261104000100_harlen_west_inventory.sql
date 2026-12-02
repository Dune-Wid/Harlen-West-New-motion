-- HARLEN WEST Phase 3C.3: staff-only, transactional SKU stock adjustments.
-- Requires Phase 3A, 3B and the successful 3C.1/3C.2 catalogue migration.
-- Apply in development project first. Existing stock is NEVER reset.
begin;

alter table public.inventory_levels
  add column if not exists low_stock_threshold integer not null default 5;

-- Validate existing rows before adding or tightening this constraint.
do $$
begin
  if exists (select 1 from public.inventory_levels where low_stock_threshold not between 0 and 1000) then
    raise exception 'Existing low-stock thresholds are out of bounds';
  end if;
end $$;
alter table public.inventory_levels
  drop constraint if exists hw_inventory_low_stock_threshold_check;
alter table public.inventory_levels
  add constraint hw_inventory_low_stock_threshold_check
    check (low_stock_threshold between 0 and 1000);

-- Some older seed runs may have inserted variants before the v3C trigger existed.
-- On conflict DO NOTHING: never alter real inventory quantities.
insert into public.inventory_levels (variant_id, on_hand, reserved)
select v.id, 0, 0 from public.product_variants v
on conflict (variant_id) do nothing;

create table if not exists public.inventory_adjustments (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null references public.product_variants(id) on delete restrict,
  actor_user_id uuid not null references auth.users(id) on delete restrict,
  event_type text not null check (event_type in ('adjustment', 'threshold')),
  delta integer not null,
  before_on_hand integer not null check (before_on_hand >= 0),
  after_on_hand integer not null check (after_on_hand >= 0),
  before_threshold integer not null check (before_threshold between 0 and 1000),
  after_threshold integer not null check (after_threshold between 0 and 1000),
  reason text not null check (char_length(btrim(reason)) between 4 and 200),
  reference text check (reference is null or char_length(reference) <= 120),
  request_id uuid not null unique,
  created_at timestamptz not null default now(),
  constraint hw_stock_ledger_consistency check (
    (event_type = 'adjustment' and delta <> 0 and after_on_hand - before_on_hand = delta and before_threshold = after_threshold)
    or (event_type = 'threshold' and delta = 0 and before_on_hand = after_on_hand and before_threshold <> after_threshold)
  )
);
create index if not exists hw_inventory_ledger_variant_date
  on public.inventory_adjustments (variant_id, created_at desc);
create index if not exists hw_inventory_ledger_date
  on public.inventory_adjustments (created_at desc);

-- Explicit table grants and policies: staff may SELECT, but nobody may
-- directly INSERT/UPDATE/DELETE stock or the audit ledger via Data API.
alter table public.inventory_levels enable row level security;
alter table public.inventory_adjustments enable row level security;
revoke all on table public.inventory_levels, public.inventory_adjustments from public, anon, authenticated;
grant select on table public.inventory_levels, public.inventory_adjustments to authenticated;

create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create or replace function private.hw_inventory_staff()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.staff_members s
    where s.user_id = (select auth.uid())
      and s.role in ('owner','manager','fulfilment')
  );
$$;
revoke all on function private.hw_inventory_staff() from public, anon, authenticated;
grant execute on function private.hw_inventory_staff() to authenticated;

drop policy if exists "HW staff read inventory" on public.inventory_levels;
create policy "HW staff read inventory" on public.inventory_levels
  for select to authenticated using ((select private.hw_inventory_staff()));
drop policy if exists "HW staff read inventory ledger" on public.inventory_adjustments;
create policy "HW staff read inventory ledger" on public.inventory_adjustments
  for select to authenticated using ((select private.hw_inventory_staff()));

-- Fulfilment staff can see draft catalogue details (SKU/name) for stock
-- checking without receiving any catalogue write permissions.
drop policy if exists "HW inventory staff read products" on public.products;
create policy "HW inventory staff read products" on public.products
  for select to authenticated using ((select private.hw_inventory_staff()));
drop policy if exists "HW inventory staff read colours" on public.product_colorways;
create policy "HW inventory staff read colours" on public.product_colorways
  for select to authenticated using ((select private.hw_inventory_staff()));
drop policy if exists "HW inventory staff read SKUs" on public.product_variants;
create policy "HW inventory staff read SKUs" on public.product_variants
  for select to authenticated using ((select private.hw_inventory_staff()));

-- SECURITY DEFINER entry points stay in NON-EXPOSED private schema.
-- A public SECURITY INVOKER wrapper is available to the authenticated client.
-- Every privileged function pins search_path and checks auth.uid() against
-- live staff membership (never trust role/actor IDs supplied by browser).
create or replace function private.hw_adjust_stock(
  p_variant_id uuid,
  p_delta integer,
  p_reason text,
  p_reference text,
  p_request_id uuid
) returns uuid
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_actor uuid := auth.uid();
  v_on_hand integer;
  v_reserved integer;
  v_threshold integer;
  v_new_on_hand bigint;
  v_previous public.inventory_adjustments%rowtype;
  v_id uuid;
begin
  if v_actor is null or not exists (
    select 1 from public.staff_members s where s.user_id = v_actor
      and s.role in ('owner','manager','fulfilment')
  ) then
    raise exception 'Inventory adjustment not authorized' using errcode = '42501';
  end if;
  if p_variant_id is null or p_request_id is null or p_delta is null or p_delta = 0 or abs(p_delta::bigint) > 10000 then
    raise exception 'Invalid variant, request ID or stock change' using errcode = '22023';
  end if;
  if p_reason is null or char_length(btrim(p_reason)) not between 4 and 200
     or (p_reference is not null and char_length(p_reference) > 120) then
    raise exception 'Invalid adjustment reason or reference' using errcode = '22023';
  end if;

  -- Serialize all changes to this SKU, including retries with the same key.
  select i.on_hand, i.reserved, i.low_stock_threshold
  into v_on_hand, v_reserved, v_threshold
  from public.inventory_levels i where i.variant_id = p_variant_id for update;
  if not found then
    raise exception 'Inventory record not found for SKU' using errcode = '22023';
  end if;

  select * into v_previous from public.inventory_adjustments a where a.request_id = p_request_id;
  if found then
    if v_previous.actor_user_id = v_actor and v_previous.variant_id = p_variant_id
       and v_previous.event_type = 'adjustment' and v_previous.delta = p_delta
       and v_previous.reason = btrim(p_reason)
       and v_previous.reference is not distinct from nullif(btrim(p_reference), '') then
      return v_previous.id; -- safe idempotent retry, no second stock change
    end if;
    raise exception 'Request ID already used with different details' using errcode = '23505';
  end if;

  v_new_on_hand := v_on_hand::bigint + p_delta::bigint;
  if v_new_on_hand < v_reserved or v_new_on_hand < 0 or v_new_on_hand > 2147483647 then
    raise exception 'Insufficient unreserved stock or quantity exceeds limit' using errcode = '23514';
  end if;

  update public.inventory_levels set on_hand = v_new_on_hand::integer, updated_at = now()
  where variant_id = p_variant_id;
  insert into public.inventory_adjustments (
    variant_id, actor_user_id, event_type, delta,
    before_on_hand, after_on_hand, before_threshold, after_threshold,
    reason, reference, request_id
  ) values (
    p_variant_id, v_actor, 'adjustment', p_delta,
    v_on_hand, v_new_on_hand::integer, v_threshold, v_threshold,
    btrim(p_reason), nullif(btrim(p_reference), ''), p_request_id
  ) returning id into v_id;
  return v_id;
end;
$$;
revoke all on function private.hw_adjust_stock(uuid,integer,text,text,uuid) from public, anon, authenticated;
grant execute on function private.hw_adjust_stock(uuid,integer,text,text,uuid) to authenticated;

create or replace function public.hw_adjust_stock(
  p_variant_id uuid, p_delta integer, p_reason text, p_reference text, p_request_id uuid
) returns uuid
language sql volatile security invoker set search_path = '' as $$
  select private.hw_adjust_stock(p_variant_id, p_delta, p_reason, p_reference, p_request_id);
$$;
revoke all on function public.hw_adjust_stock(uuid,integer,text,text,uuid) from public, anon, authenticated;
grant execute on function public.hw_adjust_stock(uuid,integer,text,text,uuid) to authenticated;

-- Changing a low-stock threshold is a separately audited Owner/Manager action.
create or replace function private.hw_set_stock_threshold(
  p_variant_id uuid, p_threshold integer, p_request_id uuid
) returns uuid
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_actor uuid := auth.uid();
  v_on_hand integer;
  v_threshold integer;
  v_previous public.inventory_adjustments%rowtype;
  v_id uuid;
begin
  if v_actor is null or not exists (
    select 1 from public.staff_members s where s.user_id = v_actor and s.role in ('owner','manager')
  ) then
    raise exception 'Threshold management not authorized' using errcode = '42501';
  end if;
  if p_variant_id is null or p_request_id is null or p_threshold is null or p_threshold not between 0 and 1000 then
    raise exception 'Invalid variant, request ID or threshold' using errcode = '22023';
  end if;

  select on_hand, low_stock_threshold into v_on_hand, v_threshold
  from public.inventory_levels where variant_id = p_variant_id for update;
  if not found then raise exception 'Inventory record not found' using errcode = '22023'; end if;

  select * into v_previous from public.inventory_adjustments where request_id = p_request_id;
  if found then
    if v_previous.actor_user_id = v_actor and v_previous.variant_id = p_variant_id
       and v_previous.event_type = 'threshold' and v_previous.after_threshold = p_threshold then
      return v_previous.id;
    end if;
    raise exception 'Request ID already used with different details' using errcode = '23505';
  end if;

  if v_threshold = p_threshold then
    raise exception 'Threshold is already set to this value' using errcode = '22023';
  end if;
  update public.inventory_levels set low_stock_threshold = p_threshold, updated_at = now()
  where variant_id = p_variant_id;
  insert into public.inventory_adjustments (
    variant_id, actor_user_id, event_type, delta,
    before_on_hand, after_on_hand, before_threshold, after_threshold,
    reason, reference, request_id
  ) values (
    p_variant_id, v_actor, 'threshold', 0, v_on_hand, v_on_hand, v_threshold, p_threshold,
    'Low stock threshold updated', null, p_request_id
  ) returning id into v_id;
  return v_id;
end;
$$;
revoke all on function private.hw_set_stock_threshold(uuid,integer,uuid) from public, anon, authenticated;
grant execute on function private.hw_set_stock_threshold(uuid,integer,uuid) to authenticated;

create or replace function public.hw_set_stock_threshold(
  p_variant_id uuid, p_threshold integer, p_request_id uuid
) returns uuid
language sql volatile security invoker set search_path = '' as $$
  select private.hw_set_stock_threshold(p_variant_id,p_threshold,p_request_id);
$$;
revoke all on function public.hw_set_stock_threshold(uuid,integer,uuid) from public, anon, authenticated;
grant execute on function public.hw_set_stock_threshold(uuid,integer,uuid) to authenticated;

commit;
