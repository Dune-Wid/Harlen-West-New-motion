-- Read-only verification after applying Phase 3C.3 in Supabase SQL Editor.
-- This query tests structural permissions, NOT simulated authenticated mutation attempts.
select 'inventory low_stock_threshold' as item,
       exists(select 1 from information_schema.columns where table_schema='public' and table_name='inventory_levels' and column_name='low_stock_threshold') as installed
union all select 'adjustment history table', to_regclass('public.inventory_adjustments') is not null
union all select 'public adjustment wrapper', to_regprocedure('public.hw_adjust_stock(uuid,integer,text,text,uuid)') is not null
union all select 'public threshold wrapper', to_regprocedure('public.hw_set_stock_threshold(uuid,integer,uuid)') is not null
union all select 'private stock function', to_regprocedure('private.hw_adjust_stock(uuid,integer,text,text,uuid)') is not null
union all select 'private staff helper', to_regprocedure('private.hw_inventory_staff()') is not null
union all select 'RLS inventory enabled', coalesce((select relrowsecurity from pg_class where oid='public.inventory_levels'::regclass),false)
union all select 'RLS history enabled', coalesce((select relrowsecurity from pg_class where oid='public.inventory_adjustments'::regclass),false)
union all select 'anonymous stock SELECT revoked', not has_table_privilege('anon','public.inventory_levels','SELECT')
union all select 'authenticated direct stock UPDATE revoked', not has_table_privilege('authenticated','public.inventory_levels','UPDATE')
union all select 'authenticated ledger INSERT revoked', not has_table_privilege('authenticated','public.inventory_adjustments','INSERT')
union all select 'anonymous adjust RPC revoked', not has_function_privilege('anon','public.hw_adjust_stock(uuid,integer,text,text,uuid)','EXECUTE');

select count(*) as inventory_rows, count(*) filter (where on_hand < reserved) as violated_reservations,
       count(*) filter (where on_hand < 0 or reserved < 0) as negative_rows
from public.inventory_levels;

select policyname, tablename, cmd, roles, qual from pg_policies
where schemaname='public' and tablename in ('inventory_levels','inventory_adjustments')
order by tablename,policyname;

select proname, n.nspname as schema_name, prosecdef as security_definer
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where proname in ('hw_adjust_stock','hw_set_stock_threshold')
order by schema_name, proname;
