-- HARLEN WEST launch content: additive migration after 20261117000100.
-- Adds owner-managed policy text. Does not change catalogue, inventory or orders.
begin;
alter table public.store_settings
  add column if not exists shipping_policy text not null default '',
  add column if not exists returns_policy text not null default '',
  add column if not exists privacy_policy text not null default '',
  add column if not exists terms_policy text not null default '';
alter table public.store_settings drop constraint if exists hw_policy_text_limits;
alter table public.store_settings add constraint hw_policy_text_limits check (
  char_length(shipping_policy)<=12000 and char_length(returns_policy)<=12000 and
  char_length(privacy_policy)<=12000 and char_length(terms_policy)<=12000
);
commit;
