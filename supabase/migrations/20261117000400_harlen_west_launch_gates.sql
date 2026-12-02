-- HARLEN WEST RC3 — confirmation gates for islandwide launch.
-- Apply after 20261117000300; additive and preserves existing settings/orders/stock.
-- Changes do NOT enable checkout or merchant payments.
begin;

alter table public.store_settings
  add column if not exists delivery_coverage text not null default 'sri_lanka_nationwide',
  add column if not exists planned_payment_methods text not null default 'cod_and_payhere',
  add column if not exists shipping_fee_confirmed boolean not null default false,
  add column if not exists policies_approved boolean not null default false,
  add column if not exists inventory_verified boolean not null default false,
  add column if not exists photography_verified boolean not null default false;

alter table public.store_settings drop constraint if exists hw_delivery_coverage_allowed;
alter table public.store_settings add constraint hw_delivery_coverage_allowed
  check (delivery_coverage in ('sri_lanka_nationwide'));
alter table public.store_settings drop constraint if exists hw_launch_payments_allowed;
alter table public.store_settings add constraint hw_launch_payments_allowed
  check (planned_payment_methods in ('cod_and_payhere'));

-- The defaults encode the owner's decisions on newly added columns.
-- Do NOT reset existing confirmation flags on a repeated migration.
-- Storefront checkout is independently gated by server environment flags.

commit;
