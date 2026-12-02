-- Safe EMERGENCY disable. DO NOT DELETE orders, inventory reservations or history.
-- 1. Set HW_ENABLE_CHECKOUT=false and HW_ENABLE_PAYHERE=false in hosting environment.
-- 2. Run this in Supabase SQL Editor to make new service-role checkouts impossible.
-- 3. Preserve the tables and audit evidence. Restore privileges only after review.
begin;
revoke execute on function public.hw_place_order(uuid,text,jsonb,jsonb,integer) from service_role;
revoke execute on function public.hw_apply_payment_event(text,integer,text) from service_role;
commit;
-- WARNING: This also disables PayHere notifications. If payments are already pending,
-- arrange manual reconciliation with the payment provider before running this rollback.
