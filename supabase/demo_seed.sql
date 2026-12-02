-- DEMONSTRATION DATA ONLY — NOT REAL STOCK, PHOTOGRAPHY, OR PRICES.
-- Run only on a fresh DEVELOPMENT Supabase project after migration.
-- This seed never creates stock; all variants begin with 0 on-hand.
begin;

insert into public.products
 (id,slug,name,family,description,price_lkr,occasions,is_featured,detail_image_path,is_published,is_demo)
select v.id,v.slug,v.name,v.family,v.description,v.price_lkr,v.occasions,v.is_featured,v.detail_image_path,true,true
from (values
  ('HW-POP-01','signature-poplin','Signature Poplin','Poplin','A clean, refined essential for the days that matter.',5900,ARRAY['office','smart-casual']::text[],true,'/images/editorial-white.webp'),
  ('HW-OXF-01','everyday-oxford','Everyday Oxford','Oxford','A modern classic with easy versatility.',6500,ARRAY['office','smart-casual','weekend']::text[],true,NULL),
  ('HW-TWL-01','refined-twill','Refined Twill','Twill','Considered details and a confident silhouette.',6900,ARRAY['office','smart-casual']::text[],true,NULL),
  ('HW-LIN-01','relaxed-linen','Relaxed Linen','Linen','Ease and texture for warmer moments.',6900,ARRAY['smart-casual','weekend']::text[],true,NULL),
  ('HW-STR-01','fine-stripe','Fine Stripe','Stripe','A subtle statement for everyday refinement.',6250,ARRAY['office','smart-casual']::text[],false,NULL),
  ('HW-OXF-02','relaxed-oxford','Relaxed Oxford','Oxford','A softer expression of the classic Oxford.',6500,ARRAY['smart-casual','weekend']::text[],false,NULL),
  ('HW-POP-02','modern-poplin','Modern Poplin','Poplin','Designed for clean lines and modern movement.',5900,ARRAY['office']::text[],false,NULL),
  ('HW-LIN-02','weekend-linen','Weekend Linen','Linen','Relaxed structure for time well spent.',6900,ARRAY['weekend']::text[],false,NULL),
  ('HW-TWL-02','night-twill','Night Twill','Twill','A deeper tone for the modern wardrobe.',6900,ARRAY['smart-casual','weekend']::text[],false,NULL),
  ('HW-STR-02','tailored-stripe','Tailored Stripe','Stripe','Classic vertical lines with an easy finish.',6250,ARRAY['office','smart-casual']::text[],false,NULL),
  ('HW-OXF-03','city-oxford','City Oxford','Oxford','A wardrobe anchor with understated presence.',6500,ARRAY['office','smart-casual']::text[],false,NULL),
  ('HW-POP-03','everyday-poplin','Everyday Poplin','Poplin','A dependable foundation for the week.',5900,ARRAY['office']::text[],false,NULL)
) as v(id,slug,name,family,description,price_lkr,occasions,is_featured,detail_image_path)
where true
on conflict(id) do update set
 slug=excluded.slug, name=excluded.name, family=excluded.family, description=excluded.description,
 price_lkr=excluded.price_lkr, occasions=excluded.occasions,
 is_featured=excluded.is_featured, detail_image_path=excluded.detail_image_path,
 is_published=true, is_demo=true;

insert into public.product_colorways(product_id,name,hex,image_path,sort_order)
values
  ('HW-POP-01','White','#f2f0ec','/images/product-white.webp',0),
  ('HW-POP-01','Sky Blue','#a4bfd9','/images/product-blue.webp',1),
  ('HW-POP-01','Midnight','#172a40','/images/product-navy.webp',2),
  ('HW-OXF-01','Sky Blue','#a4bfd9','/images/product-blue.webp',0),
  ('HW-OXF-01','White','#f2f0ec','/images/product-white.webp',1),
  ('HW-OXF-01','Stone','#c2b19f','/images/product-sand.webp',2),
  ('HW-TWL-01','Midnight','#172a40','/images/product-navy.webp',0),
  ('HW-TWL-01','Charcoal','#4a4c4e','/images/product-charcoal.webp',1),
  ('HW-LIN-01','Sand','#c2b19f','/images/product-sand.webp',0),
  ('HW-LIN-01','Sage','#848c7c','/images/product-sage.webp',1),
  ('HW-LIN-01','White','#f2f0ec','/images/product-white.webp',2),
  ('HW-STR-01','Blue Stripe','#99abc2','/images/product-stripe.webp',0),
  ('HW-STR-01','White','#f2f0ec','/images/product-white.webp',1),
  ('HW-STR-01','Navy','#172a40','/images/product-navy.webp',2),
  ('HW-OXF-02','Sage','#848c7c','/images/product-sage.webp',0),
  ('HW-OXF-02','Sky Blue','#a4bfd9','/images/product-blue.webp',1),
  ('HW-OXF-02','Blush','#b77786','/images/product-pink.webp',2),
  ('HW-POP-02','White','#f2f0ec','/images/product-white.webp',0),
  ('HW-POP-02','Stone','#c2b19f','/images/product-sand.webp',1),
  ('HW-POP-02','Sky Blue','#a4bfd9','/images/product-blue.webp',2),
  ('HW-LIN-02','Stone','#c2b19f','/images/product-sand.webp',0),
  ('HW-LIN-02','White','#f2f0ec','/images/product-white.webp',1),
  ('HW-LIN-02','Sage','#848c7c','/images/product-sage.webp',2),
  ('HW-TWL-02','Charcoal','#4a4c4e','/images/product-charcoal.webp',0),
  ('HW-TWL-02','Midnight','#172a40','/images/product-navy.webp',1),
  ('HW-STR-02','Blue Stripe','#99abc2','/images/product-stripe.webp',0),
  ('HW-STR-02','Charcoal','#4a4c4e','/images/product-charcoal.webp',1),
  ('HW-STR-02','White','#f2f0ec','/images/product-white.webp',2),
  ('HW-OXF-03','White','#f2f0ec','/images/product-white.webp',0),
  ('HW-OXF-03','Midnight','#172a40','/images/product-navy.webp',1),
  ('HW-OXF-03','Sky Blue','#a4bfd9','/images/product-blue.webp',2),
  ('HW-POP-03','White','#f2f0ec','/images/product-white.webp',0),
  ('HW-POP-03','Sky Blue','#a4bfd9','/images/product-blue.webp',1),
  ('HW-POP-03','Charcoal','#4a4c4e','/images/product-charcoal.webp',2)
on conflict (product_id,name) do update set
 hex=excluded.hex,image_path=excluded.image_path,sort_order=excluded.sort_order;

-- Create 5 sample sizes for each colourway; no inventory is available for sale yet.
insert into public.product_variants(colorway_id,size,sku,is_active)
select c.id,s.size,
  c.product_id || '-' || upper(regexp_replace(c.name, '[^a-zA-Z0-9]', '', 'g')) || '-' || s.size,
  true
from public.product_colorways c
join public.products p on p.id=c.product_id and p.is_demo=true
cross join (values ('S'),('M'),('L'),('XL'),('XXL')) s(size)
where true
on conflict(sku) do nothing;

insert into public.inventory_levels(variant_id,on_hand,reserved)
select v.id,0,0 from public.product_variants v
join public.product_colorways c on c.id=v.colorway_id
join public.products p on p.id=c.product_id and p.is_demo=true
where true
on conflict(variant_id) do nothing;

commit;
