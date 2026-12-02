-- Run after the RC3 migration in Supabase SQL Editor.
select id, delivery_coverage, planned_payment_methods, shipping_fee_lkr,
       shipping_fee_confirmed, policies_approved, inventory_verified,
       photography_verified, (contact_email <> '') as contact_provided
from public.store_settings where id = 1;

select column_name, data_type, is_nullable
from information_schema.columns
where table_schema='public' and table_name='store_settings' and column_name in
('delivery_coverage','planned_payment_methods','shipping_fee_confirmed',
 'policies_approved','inventory_verified','photography_verified')
order by column_name;
