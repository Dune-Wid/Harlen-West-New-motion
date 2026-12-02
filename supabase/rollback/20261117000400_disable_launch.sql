-- Safe emergency rollback: disables approval gates WITHOUT deleting columns or data.
-- Keep HW_ENABLE_CHECKOUT=false and HW_ENABLE_PAYHERE=false in .env.local as well.
begin;
update public.store_settings
set shipping_fee_confirmed=false, policies_approved=false,
    inventory_verified=false, photography_verified=false,
    updated_at=now()
where id=1;
commit;
