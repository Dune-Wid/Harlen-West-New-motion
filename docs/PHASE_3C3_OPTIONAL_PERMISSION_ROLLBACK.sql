-- OPTIONAL EMERGENCY DATABASE ACCESS ROLLBACK.
-- Run ONLY if you need to disable inventory management after applying the patch.
-- No ledger rows, inventory, thresholds or other business records are deleted.
-- First rollback application files with node hw-inventory-phase3c3/rollback.mjs
begin;
revoke execute on function public.hw_adjust_stock(uuid,integer,text,text,uuid) from authenticated;
revoke execute on function public.hw_set_stock_threshold(uuid,integer,uuid) from authenticated;
revoke execute on function private.hw_adjust_stock(uuid,integer,text,text,uuid) from authenticated;
revoke execute on function private.hw_set_stock_threshold(uuid,integer,uuid) from authenticated;
revoke select on table public.inventory_levels, public.inventory_adjustments from authenticated;
drop policy if exists "HW staff read inventory" on public.inventory_levels;
drop policy if exists "HW staff read inventory ledger" on public.inventory_adjustments;
drop policy if exists "HW inventory staff read products" on public.products;
drop policy if exists "HW inventory staff read colours" on public.product_colorways;
drop policy if exists "HW inventory staff read SKUs" on public.product_variants;
commit;
