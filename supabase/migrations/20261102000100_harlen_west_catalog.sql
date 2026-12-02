-- HARLEN WEST Phase 3A: durable, relational commerce foundation.
-- Designed for Supabase PostgreSQL, with RLS on every public table.
-- Public keys may READ published catalog ONLY. Never expose service/secret keys.
begin;

create table if not exists public.products (
  id text primary key,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  family text not null check (family in ('Poplin','Oxford','Twill','Linen','Stripe')),
  description text not null default '',
  price_lkr integer not null check (price_lkr > 0),
  occasions text[] not null default '{}',
  detail_image_path text,
  is_featured boolean not null default false,
  is_published boolean not null default false,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_colorways (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products(id) on delete cascade,
  name text not null,
  hex text not null check (hex ~ '^#[0-9A-Fa-f]{6}$'),
  image_path text not null,
  sort_order integer not null default 0,
  unique(product_id, name)
);

create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  colorway_id uuid not null references public.product_colorways(id) on delete cascade,
  size text not null check (size in ('S','M','L','XL','XXL')),
  sku text not null unique,
  is_active boolean not null default true,
  unique(colorway_id, size)
);

-- Private: availability is NOT a field supplied by the browser when taking an order.
create table if not exists public.inventory_levels (
  variant_id uuid primary key references public.product_variants(id) on delete cascade,
  on_hand integer not null default 0 check (on_hand >= 0),
  reserved integer not null default 0 check (reserved >= 0 and reserved <= on_hand),
  updated_at timestamptz not null default now()
);

-- Private tables, not directly accessible to anonymous or regular users.
-- Orders stay dormant until a server-authenticated checkout is implemented.
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  public_reference text unique,
  customer_user_id uuid references auth.users(id) on delete set null,
  guest_email text,
  guest_phone text,
  shipping_name text not null,
  shipping_address jsonb not null,
  subtotal_lkr integer not null check (subtotal_lkr >= 0),
  delivery_lkr integer not null default 0 check (delivery_lkr >= 0),
  total_lkr integer not null check (total_lkr >= 0),
  status text not null default 'pending' check (status in ('pending','confirmed','fulfilling','shipped','delivered','cancelled','refunded')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid','pending','paid','failed','refunded')),
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  variant_id uuid references public.product_variants(id) on delete set null,
  product_name_snapshot text not null,
  variant_snapshot text not null,
  sku_snapshot text not null,
  unit_price_lkr integer not null check (unit_price_lkr >= 0),
  quantity integer not null check (quantity > 0),
  line_total_lkr integer not null check (line_total_lkr >= 0)
);

-- Staff membership will be used by the secure admin application in Phase 3B.
-- No browser-side staff writes are granted in Phase 3A.
create table if not exists public.staff_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('owner','manager','fulfilment')),
  created_at timestamptz not null default now()
);

create index if not exists idx_products_published on public.products(is_published);
create index if not exists idx_colorways_product on public.product_colorways(product_id, sort_order);
create index if not exists idx_variants_color on public.product_variants(colorway_id);
create index if not exists idx_orders_created on public.orders(created_at desc);
create index if not exists idx_order_items_order on public.order_items(order_id);

alter table public.products enable row level security;
alter table public.product_colorways enable row level security;
alter table public.product_variants enable row level security;
alter table public.inventory_levels enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.staff_members enable row level security;

-- Remove implicit grants and explicitly restore only catalog SELECT.
revoke all on table public.products, public.product_colorways,
  public.product_variants, public.inventory_levels, public.orders,
  public.order_items, public.staff_members from anon, authenticated;

grant select on table public.products, public.product_colorways,
  public.product_variants to anon, authenticated;

create policy "Published products are visible" on public.products
  for select to anon, authenticated using (is_published = true);

create policy "Published product colours are visible" on public.product_colorways
  for select to anon, authenticated using (
    exists (select 1 from public.products p where p.id = product_id and p.is_published = true)
  );

create policy "Published active variants are visible" on public.product_variants
  for select to anon, authenticated using (
    is_active and exists (
      select 1 from public.product_colorways c
      join public.products p on p.id = c.product_id
      where c.id = colorway_id and p.is_published = true
    )
  );

-- No policies for inventory, orders, order_items, staff_members:
-- deny all access through publishable-key or ordinary Auth sessions.
-- Admin and checkout operations must use server-only authorization and
-- transactional business logic, added and tested in later phases.
commit;
