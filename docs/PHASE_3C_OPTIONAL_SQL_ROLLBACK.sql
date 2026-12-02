-- OPTIONAL PHASE 3C *PERMISSION* ROLLBACK.
-- Run manually only if you need to revert to the Phase 3B read-only catalogue.
-- No data/columns dropped: products created in Phase 3C remain in the database.
-- This SQL does not reverse manual product edits or archived state.
begin;
revoke all on public.products, public.product_colorways, public.product_variants from anon, authenticated;
grant select on public.products, public.product_colorways, public.product_variants to anon, authenticated;

drop policy if exists "Public can see published products" on public.products;
drop policy if exists "Staff can see all products" on public.products;
drop policy if exists "Staff create products" on public.products;
drop policy if exists "Staff update products" on public.products;
drop policy if exists "Public can see published colours" on public.product_colorways;
drop policy if exists "Staff can see all colours" on public.product_colorways;
drop policy if exists "Staff create colours" on public.product_colorways;
drop policy if exists "Staff update colours" on public.product_colorways;
drop policy if exists "Public can see published sizes" on public.product_variants;
drop policy if exists "Staff can see all sizes" on public.product_variants;
drop policy if exists "Staff create sizes" on public.product_variants;
drop policy if exists "Staff update sizes" on public.product_variants;

-- Return to published-only public catalogue visibility, including new archive/active flags.
create policy "Published products are visible" on public.products
  for select to anon, authenticated using (is_published and archived_at is null);
create policy "Published product colours are visible" on public.product_colorways
  for select to anon, authenticated using (
    is_active and exists (select 1 from public.products p where p.id=product_id and p.is_published and p.archived_at is null));
create policy "Published active variants are visible" on public.product_variants
  for select to anon, authenticated using (
    is_active and exists (select 1 from public.product_colorways c
      join public.products p on p.id=c.product_id
      where c.id=colorway_id and c.is_active and p.is_published and p.archived_at is null));

revoke execute on function private.hw_catalog_editor() from authenticated;
commit;
