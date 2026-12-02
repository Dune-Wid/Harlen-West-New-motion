-- HARLEN WEST Commerce Release | Phase 4 | Run after all four earlier migrations.
-- Review and back up Supabase database first. Applies to DEVELOPMENT/STAGING.
-- Order creation & stock reservations are one atomic PostgreSQL transaction.
begin;

create table if not exists public.store_settings (
  id smallint primary key default 1 check (id = 1),
  shipping_fee_lkr integer not null default 0 check (shipping_fee_lkr between 0 and 100000),
  free_shipping_threshold_lkr integer not null default 0 check (free_shipping_threshold_lkr between 0 and 5000000),
  contact_email text not null default '',
  whatsapp_number text not null default '',
  checkout_message text not null default 'Orders are not yet enabled.',
  updated_at timestamptz not null default now()
);
insert into public.store_settings (id) values (1) on conflict (id) do nothing;
alter table public.store_settings enable row level security;
revoke all on public.store_settings from anon, authenticated;
grant select on public.store_settings to authenticated;
create policy "HW staff read settings" on public.store_settings for select to authenticated
 using ((select private.hw_inventory_staff()));

create table if not exists public.product_media (
  id uuid primary key default gen_random_uuid(),
  colorway_id uuid not null references public.product_colorways(id) on delete restrict,
  storage_path text not null unique,
  alt_text text not null default '',
  sort_order integer not null default 0 check (sort_order between 0 and 10000),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists hw_product_media_color on public.product_media(colorway_id,sort_order);
alter table public.product_media enable row level security;
revoke all on public.product_media from anon, authenticated;
grant select on public.product_media to anon;
grant select, insert, update on public.product_media to authenticated;
create policy "HW public sees active media" on public.product_media for select to anon, authenticated using (
 is_active and exists(select 1 from public.product_colorways c
 join public.products p on p.id=c.product_id
 where c.id=colorway_id and c.is_active and p.is_published and p.archived_at is null)
);
create policy "HW editors see media" on public.product_media for select to authenticated using ((select private.hw_catalog_editor()));
create policy "HW editors add media" on public.product_media for insert to authenticated with check ((select private.hw_catalog_editor()));
create policy "HW editors edit media" on public.product_media for update to authenticated using ((select private.hw_catalog_editor())) with check ((select private.hw_catalog_editor()));


-- Safe public stock signal: expose only available/not available for published active SKUs.
-- No private quantities, reservations or adjustment history are visible.
create or replace view public.hw_public_availability with (security_barrier=true) as
select v.id as variant_id, (i.on_hand > i.reserved) as available
from public.product_variants v
join public.product_colorways c on c.id=v.colorway_id
join public.products p on p.id=c.product_id
join public.inventory_levels i on i.variant_id=v.id
where v.is_active and c.is_active and p.is_published and p.archived_at is null;
revoke all on public.hw_public_availability from public,anon,authenticated;
grant select on public.hw_public_availability to anon,authenticated;

-- Public object storage: images are intentionally public; ONLY staff may upload/modify.
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('harlen-product-media','harlen-product-media',true,8388608,array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
drop policy if exists "HW public read product photos" on storage.objects;
create policy "HW public read product photos" on storage.objects for select to anon, authenticated
using (bucket_id = 'harlen-product-media');
drop policy if exists "HW staff upload product photos" on storage.objects;
create policy "HW staff upload product photos" on storage.objects for insert to authenticated
with check (bucket_id = 'harlen-product-media' and (select private.hw_catalog_editor()));
drop policy if exists "HW staff delete product photos" on storage.objects;
create policy "HW staff delete product photos" on storage.objects for delete to authenticated
using (bucket_id = 'harlen-product-media' and (select private.hw_catalog_editor()));

alter table public.orders add column if not exists checkout_token uuid unique default gen_random_uuid();
alter table public.orders add column if not exists checkout_request_id uuid unique;
alter table public.orders add column if not exists payment_method text not null default 'cod'
  check (payment_method in ('cod','payhere'));
alter table public.orders add column if not exists shipped_at timestamptz;
alter table public.orders add column if not exists delivered_at timestamptz;
alter table public.orders add column if not exists updated_at timestamptz not null default now();
create index if not exists hw_orders_recent on public.orders(created_at desc);

-- Private order tables remain inaccessible via public client directly.
revoke all on public.orders,public.order_items from anon,authenticated;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Authenticated staff may view orders. No direct writes: all edits flow through guarded RPC.
grant select on public.orders,public.order_items to authenticated;
create policy "HW staff read orders" on public.orders for select to authenticated
using ((select private.hw_inventory_staff()));
create policy "HW staff read order lines" on public.order_items for select to authenticated
using ((select private.hw_inventory_staff()));

-- Order creation: service-role ONLY, never grant to anon or authenticated.
-- The function uses current catalogue price, published state, SKU status and row-locked inventory.
create or replace function public.hw_place_order(
  p_request_id uuid, p_payment_method text, p_customer jsonb,
  p_items jsonb, p_delivery_lkr integer
) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
 v_order uuid;
 v_ref text;
 v_token uuid;
 v_subtotal bigint := 0;
 v_line record;
 v_count integer;
 v_customer_name text;
 v_email text;
 v_phone text;
 v_addr jsonb;
 v_previous record;
 v_qty integer;
 v_available integer;
 v_row record;
begin
 if auth.role() <> 'service_role' then raise exception 'Forbidden' using errcode='42501'; end if;
 if p_request_id is null or p_payment_method not in ('cod','payhere') or p_delivery_lkr not between 0 and 100000 then
   raise exception 'Invalid checkout request' using errcode='22023'; end if;
 if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 20 then
   raise exception 'Invalid cart size' using errcode='22023'; end if;
 v_customer_name:=btrim(coalesce(p_customer->>'name',''));
 v_email:=lower(btrim(coalesce(p_customer->>'email','')));
 v_phone:=btrim(coalesce(p_customer->>'phone',''));
 v_addr:=p_customer->'address';
 if length(v_customer_name) not between 2 and 120 or length(v_email) not between 5 and 180
   or v_email not like '%@%.%' or length(v_phone) not between 9 and 20
   or v_addr is null or jsonb_typeof(v_addr)<>'object' then
   raise exception 'Invalid customer details' using errcode='22023'; end if;
 if char_length(coalesce(v_addr->>'line1','')) not between 5 and 180
    or char_length(coalesce(v_addr->>'city','')) not between 2 and 100
    or char_length(coalesce(v_addr->>'district','')) not between 2 and 100 then
   raise exception 'Incomplete delivery address' using errcode='22023'; end if;

 -- Serializable, idempotent checkout retries. One request ID always resolves to one order.
 select id,public_reference,checkout_token into v_previous
 from public.orders where checkout_request_id=p_request_id for update;
 if found then
   return jsonb_build_object('id',v_previous.id,'reference',v_previous.public_reference,'token',v_previous.checkout_token);
 end if;

 -- Lock stock in deterministic variant order, preventing oversell and deadlocks.
 for v_row in
   select (x->>'variant_id')::uuid as variant_id, sum((x->>'quantity')::integer)::integer as qty
   from jsonb_array_elements(p_items) x
   group by (x->>'variant_id')::uuid order by 1
 loop
   if v_row.qty is null or v_row.qty < 1 or v_row.qty > 20 then
     raise exception 'Quantity must be between 1 and 20' using errcode='22023'; end if;
   select i.on_hand-i.reserved as available,p.price_lkr as price
   into v_available,v_qty
   from public.inventory_levels i
   join public.product_variants v on v.id=i.variant_id
   join public.product_colorways c on c.id=v.colorway_id
   join public.products p on p.id=c.product_id
   where i.variant_id=v_row.variant_id and v.is_active and c.is_active
   and p.is_published and p.archived_at is null
   for update of i;
   if not found or v_available<v_row.qty then
     raise exception 'A selected size is unavailable or insufficient stock' using errcode='23514'; end if;
   v_subtotal:=v_subtotal+(v_qty::bigint*v_row.qty);
 end loop;
 if v_subtotal>100000000 then raise exception 'Order limit exceeded' using errcode='22023'; end if;
 v_order:=gen_random_uuid(); v_token:=gen_random_uuid();
 v_ref:='HW-'||upper(substr(replace(v_order::text,'-',''),1,12));
 insert into public.orders(
  id,public_reference,checkout_request_id,checkout_token,guest_email,guest_phone,
  shipping_name,shipping_address,subtotal_lkr,delivery_lkr,total_lkr,status,payment_status,payment_method)
 values(v_order,v_ref,p_request_id,v_token,v_email,v_phone,v_customer_name,v_addr,
   v_subtotal::integer,p_delivery_lkr,(v_subtotal+p_delivery_lkr)::integer,'pending',
   case when p_payment_method='payhere' then 'pending' else 'unpaid' end,p_payment_method);
 for v_row in
   select (x->>'variant_id')::uuid as variant_id, sum((x->>'quantity')::integer)::integer as qty
   from jsonb_array_elements(p_items) x
   group by (x->>'variant_id')::uuid order by 1
 loop
   update public.inventory_levels set reserved=reserved+v_row.qty,updated_at=now()
   where variant_id=v_row.variant_id;
   insert into public.order_items(order_id,variant_id,product_name_snapshot,variant_snapshot,
      sku_snapshot,unit_price_lkr,quantity,line_total_lkr)
   select v_order,v.id,p.name,c.name||' / '||v.size,v.sku,p.price_lkr,v_row.qty,p.price_lkr*v_row.qty
   from public.product_variants v join public.product_colorways c on c.id=v.colorway_id
   join public.products p on p.id=c.product_id where v.id=v_row.variant_id;
 end loop;
 return jsonb_build_object('id',v_order,'reference',v_ref,'token',v_token);
end;$$;
revoke all on function public.hw_place_order(uuid,text,jsonb,jsonb,integer) from public,anon,authenticated;
grant execute on function public.hw_place_order(uuid,text,jsonb,jsonb,integer) to service_role;

-- All changes are transactional and role-checked at time of write, not just at page render.
create or replace function public.hw_change_order_status(p_id uuid,p_status text)
returns void language plpgsql volatile security definer set search_path='' as $$
declare v_order public.orders%rowtype; v_actor uuid:=auth.uid(); v_item record;
begin
 if v_actor is null or not exists(select 1 from public.staff_members
 where user_id=v_actor and role in ('owner','manager','fulfilment')) then
 raise exception 'Not authorized' using errcode='42501'; end if;
 select * into v_order from public.orders where id=p_id for update;
 if not found then raise exception 'Order not found' using errcode='22023'; end if;
 if p_status not in ('confirmed','fulfilling','shipped','delivered','cancelled') then
 raise exception 'Invalid transition' using errcode='22023'; end if;
 if (p_status='confirmed' and v_order.status<>'pending') or
 (p_status='fulfilling' and v_order.status<>'confirmed') or
 (p_status='shipped' and v_order.status<>'fulfilling') or
 (p_status='delivered' and v_order.status<>'shipped') or
 (p_status='cancelled' and v_order.status not in ('pending','confirmed')) then
 raise exception 'Invalid order status transition' using errcode='22023'; end if;
 if v_order.payment_method='payhere' and v_order.payment_status='paid' and p_status='cancelled' then
 raise exception 'Paid orders require a verified refund process' using errcode='22023';end if;
 if v_order.payment_method='payhere' and v_order.payment_status<>'paid' and p_status<>'cancelled' then
 raise exception 'Card payment not verified' using errcode='22023'; end if;
 if p_status in ('shipped','cancelled') then
  for v_item in select variant_id,quantity from public.order_items where order_id=p_id order by variant_id loop
   if p_status='shipped' then
    update public.inventory_levels set reserved=reserved-v_item.quantity,
      on_hand=on_hand-v_item.quantity,updated_at=now() where variant_id=v_item.variant_id
      and reserved>=v_item.quantity and on_hand>=v_item.quantity;
   else
    update public.inventory_levels set reserved=reserved-v_item.quantity,updated_at=now()
      where variant_id=v_item.variant_id and reserved>=v_item.quantity;
   end if;
   if not found then raise exception 'Inventory reservation mismatch' using errcode='23514'; end if;
  end loop;
 end if;
 update public.orders set status=p_status,updated_at=now(),
 shipped_at=case when p_status='shipped' then now() else shipped_at end,
 delivered_at=case when p_status='delivered' then now() else delivered_at end
 where id=p_id;
end;$$;
revoke all on function public.hw_change_order_status(uuid,text) from public,anon,authenticated;
grant execute on function public.hw_change_order_status(uuid,text) to authenticated;

-- Service-role-only PayHere webhook state handling after cryptographic signature verification.
create or replace function public.hw_apply_payment_event(
 p_reference text,p_status_code integer,p_payment_id text)
returns void language plpgsql volatile security definer set search_path='' as $$
declare v_order public.orders%rowtype; v_item record;
begin
 if auth.role()<>'service_role' then raise exception 'Forbidden' using errcode='42501'; end if;
 select * into v_order from public.orders where public_reference=p_reference for update;
 if not found or v_order.payment_method<>'payhere' then raise exception 'Unknown payment order' using errcode='22023'; end if;
 if p_status_code=2 then
   if v_order.status='cancelled' then raise exception 'Late payment: manual refund/reconciliation required' using errcode='22023'; end if;
   if v_order.payment_status='paid' then return; end if;
   update public.orders set payment_status='paid',status='confirmed',updated_at=now() where id=v_order.id;
 elsif p_status_code in (-1,-2,-3) then
   if v_order.payment_status='paid' then raise exception 'Paid order reversal requires manual intervention' using errcode='22023'; end if;
   if v_order.status<>'cancelled' then
    for v_item in select variant_id,quantity from public.order_items where order_id=v_order.id order by variant_id loop
     update public.inventory_levels set reserved=reserved-v_item.quantity,updated_at=now()
       where variant_id=v_item.variant_id and reserved>=v_item.quantity;
     if not found then raise exception 'Reservation missing' using errcode='23514'; end if;
    end loop;
    update public.orders set payment_status='failed',status='cancelled',updated_at=now() where id=v_order.id;
   end if;
 end if;
end;$$;
revoke all on function public.hw_apply_payment_event(text,integer,text) from public,anon,authenticated;
grant execute on function public.hw_apply_payment_event(text,integer,text) to service_role;


-- Role changes are serialized and prohibit losing the final Owner.
create or replace function public.hw_set_staff_role(p_user uuid,p_role text)
returns void language plpgsql volatile security definer set search_path='' as $$
declare v_actor uuid:=auth.uid();v_old text;
begin
 if v_actor is null or not exists(select 1 from public.staff_members where user_id=v_actor and role='owner') then
   raise exception 'Owner role required' using errcode='42501';
 end if;
 if p_role not in ('owner','manager','fulfilment') then raise exception 'Invalid staff role' using errcode='22023';end if;
 lock table public.staff_members in share row exclusive mode;
 select role into v_old from public.staff_members where user_id=p_user;
 if not found then raise exception 'Staff member missing' using errcode='22023';end if;
 if p_user=v_actor and p_role<>'owner' then raise exception 'Cannot demote yourself' using errcode='22023';end if;
 if v_old='owner' and p_role<>'owner' and (select count(*) from public.staff_members where role='owner')<=1 then
   raise exception 'Last owner cannot be removed' using errcode='23514';end if;
 update public.staff_members set role=p_role where user_id=p_user;
end;$$;
revoke all on function public.hw_set_staff_role(uuid,text) from public,anon,authenticated;
grant execute on function public.hw_set_staff_role(uuid,text) to authenticated;

commit;
