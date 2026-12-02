-- HARLEN WEST Phase 3C verification — read-only and safe to run in SQL Editor.
-- This checks grants/policies and seed data. It does NOT simulate real Auth tokens.
select
  to_regclass('public.products') is not null as products_table,
  to_regclass('public.product_colorways') is not null as colorways_table,
  to_regclass('public.product_variants') is not null as variants_table,
  to_regclass('public.inventory_levels') is not null as inventory_table;

select c.relname as table_name, c.relrowsecurity as rls_enabled
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relname in
  ('products','product_colorways','product_variants','inventory_levels','orders','order_items','staff_members')
order by c.relname;

select p.schemaname, p.tablename, p.policyname, p.roles, p.cmd
from pg_policies p
where p.schemaname='public' and p.tablename in ('products','product_colorways','product_variants','staff_members')
order by p.tablename,p.cmd,p.policyname;

select role, tablename,
  has_table_privilege(role, 'public.'||tablename, 'SELECT') as can_select,
  has_table_privilege(role, 'public.'||tablename, 'INSERT') as can_insert,
  has_table_privilege(role, 'public.'||tablename, 'UPDATE') as can_update,
  has_table_privilege(role, 'public.'||tablename, 'DELETE') as can_delete
from (values ('anon'),('authenticated')) r(role)
cross join (values ('products'),('product_colorways'),('product_variants'),
                   ('inventory_levels'),('orders'),('order_items'),('staff_members')) t(tablename)
order by tablename,role;

select count(*) as all_products,
  count(*) filter (where is_published and archived_at is null) as public_products,
  count(*) filter (where archived_at is not null) as archived_products
from public.products;
