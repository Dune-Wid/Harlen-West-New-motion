-- HARLEN WEST Phase 3C: owner/manager catalogue management.
-- Requires Phase 3A and 3B. Apply to development/staging first.
-- No order, payment or stock quantities are modified.
begin;

alter table public.products add column if not exists archived_at timestamptz;
alter table public.product_colorways add column if not exists is_active boolean not null default true;
create index if not exists idx_products_catalog_admin on public.products(archived_at, is_published, created_at desc);

-- A new variant starts with zero inventory; create its private ledger entry automatically.
create or replace function public.hw_new_variant_inventory()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.inventory_levels(variant_id,on_hand,reserved)
  values(new.id,0,0)
  on conflict (variant_id) do nothing;
  return new;
end;
$$;
revoke all on function public.hw_new_variant_inventory() from public, anon, authenticated;
drop trigger if exists hw_variant_inventory_after_insert on public.product_variants;
create trigger hw_variant_inventory_after_insert
  after insert on public.product_variants
  for each row execute function public.hw_new_variant_inventory();

-- Product revisions support safe editing and stale-form detection.
create or replace function public.hw_product_update_guard()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.archived_at is not null then
    new.is_published := false;
  end if;
  -- Publishing requires an enabled colour with at least one enabled size.
  if new.is_published and (not old.is_published or old.archived_at is distinct from new.archived_at) then
    if not exists (
      select 1 from public.product_colorways c
      join public.product_variants v on v.colorway_id = c.id
      where c.product_id = new.id and c.is_active and v.is_active
    ) then
      raise exception 'Cannot publish without an active colourway and size'
        using errcode = '23514';
    end if;
  end if;
  new.updated_at := clock_timestamp();
  return new;
end;
$$;
drop trigger if exists hw_product_before_update on public.products;
create trigger hw_product_before_update
  before update on public.products
  for each row execute function public.hw_product_update_guard();

-- Staff authorization helper runs inside Postgres, so a forged client role is useless.
-- The function is NOT a way to elevate permissions: it only returns a boolean.
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;
create or replace function private.hw_catalog_editor()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.staff_members sm
    where sm.user_id = (select auth.uid())
      and sm.role in ('owner', 'manager')
  );
$$;
revoke all on function private.hw_catalog_editor() from public, anon;
grant execute on function private.hw_catalog_editor() to authenticated;

-- RLS + explicit GRANTS: public shoppers get published, unarchived, active data only.
alter table public.products enable row level security;
alter table public.product_colorways enable row level security;
alter table public.product_variants enable row level security;
revoke all on public.products, public.product_colorways, public.product_variants from anon, authenticated;
grant select on public.products, public.product_colorways, public.product_variants to anon;
grant select, insert, update on public.products, public.product_colorways, public.product_variants to authenticated;
-- Deliberately never grant DELETE: archival preserves future order references.

-- Replace Phase 3A public visibility rules. All catalogue tables have the same editor guard.
drop policy if exists "Published products are visible" on public.products;
drop policy if exists "Published product colours are visible" on public.product_colorways;
drop policy if exists "Published active variants are visible" on public.product_variants;

create policy "Public can see published products" on public.products
  for select to anon, authenticated using (is_published and archived_at is null);
create policy "Staff can see all products" on public.products
  for select to authenticated using ((select private.hw_catalog_editor()));
create policy "Staff create products" on public.products
  for insert to authenticated with check ((select private.hw_catalog_editor()));
create policy "Staff update products" on public.products
  for update to authenticated using ((select private.hw_catalog_editor()))
  with check ((select private.hw_catalog_editor()));

create policy "Public can see published colours" on public.product_colorways
  for select to anon, authenticated using (
    is_active and exists (
      select 1 from public.products p
      where p.id = product_id and p.is_published and p.archived_at is null
    )
  );
create policy "Staff can see all colours" on public.product_colorways
  for select to authenticated using ((select private.hw_catalog_editor()));
create policy "Staff create colours" on public.product_colorways
  for insert to authenticated with check ((select private.hw_catalog_editor()));
create policy "Staff update colours" on public.product_colorways
  for update to authenticated using ((select private.hw_catalog_editor()))
  with check ((select private.hw_catalog_editor()));

create policy "Public can see published sizes" on public.product_variants
  for select to anon, authenticated using (
    is_active and exists (
      select 1 from public.product_colorways c
      join public.products p on p.id = c.product_id
      where c.id = colorway_id and c.is_active and p.is_published and p.archived_at is null
    )
  );
create policy "Staff can see all sizes" on public.product_variants
  for select to authenticated using ((select private.hw_catalog_editor()));
create policy "Staff create sizes" on public.product_variants
  for insert to authenticated with check ((select private.hw_catalog_editor()));
create policy "Staff update sizes" on public.product_variants
  for update to authenticated using ((select private.hw_catalog_editor()))
  with check ((select private.hw_catalog_editor()));

-- Keep these wholly private, even for authenticated staff browser sessions.
revoke all on public.inventory_levels, public.orders, public.order_items, public.staff_members from anon;
revoke all on public.inventory_levels, public.orders, public.order_items from authenticated;
-- staff_members SELECT policy and authenticated SELECT grant from Phase 3B remain unchanged.
commit;
