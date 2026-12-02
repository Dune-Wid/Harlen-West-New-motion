-- HARLEN WEST Commerce Release: run in Supabase SQL Editor after migration.
select 'store_settings' as object, to_regclass('public.store_settings') is not null as installed
union all select 'product_media',to_regclass('public.product_media') is not null
union all select 'public availability view',to_regclass('public.hw_public_availability') is not null
union all select 'order_items',to_regclass('public.order_items') is not null
union all select 'inventory_adjustments',to_regclass('public.inventory_adjustments') is not null;

select relname as table_name, relrowsecurity as rls_enabled from pg_class
where relnamespace='public'::regnamespace
 and relname in ('orders','order_items','product_media','inventory_levels','store_settings');

select 'stock_bad_rows' as check_name,count(*) as total
from public.inventory_levels where on_hand<0 or reserved<0 or reserved>on_hand;

select 'order_with_invalid_totals' as check_name,count(*) as total
from public.orders where subtotal_lkr+delivery_lkr <> total_lkr;

select proname as function_name, pg_get_function_identity_arguments(p.oid) as arguments
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and proname in ('hw_place_order','hw_change_order_status','hw_apply_payment_event','hw_set_staff_role');
