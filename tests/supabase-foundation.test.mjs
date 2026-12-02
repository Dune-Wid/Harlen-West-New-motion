import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
const root = process.cwd();
const read = p => readFileSync(resolve(root,p),'utf8');

test('Supabase schema contains all expected commerce tables and RLS',()=>{
 const sql=read('supabase/migrations/20261102000100_harlen_west_catalog.sql');
 for(const t of ['products','product_colorways','product_variants','inventory_levels','orders','order_items','staff_members']){
  assert.match(sql,new RegExp(`create table if not exists public\.${t}`));
  assert.ok(sql.includes(`alter table public.${t} enable row level security;`),t);
 }
 assert.ok(!sql.includes('create policy "Public write'));
 assert.ok(sql.includes('revoke all on table'));
});
test('published catalogue only and private order data',()=>{
 const sql=read('supabase/migrations/20261102000100_harlen_west_catalog.sql');
 assert.ok(sql.includes('Published products are visible'));
 assert.ok(!sql.includes('grant select on table public.orders'));
 assert.ok(!sql.includes('grant insert on table public.orders'));
});
test('store routes use the Supabase catalogue source',()=>{
 for(const p of ['src/app/page.tsx','src/app/shop/page.tsx','src/app/shop/[slug]/page.tsx','src/app/collections/[slug]/page.tsx']){
  assert.ok(read(p).includes('getStorefrontProducts'),p);
 }
 assert.ok(read('src/lib/supabase/catalog-source.ts').includes('HW_CATALOG_SOURCE'));
});
test('development seed exists and local demo data remains untouched',()=>{
 assert.ok(read('supabase/demo_seed.sql').includes('DEMONSTRATION DATA ONLY'));
 assert.ok(read('src/lib/catalog.ts').includes('export const products'));
 assert.ok(existsSync(resolve(root,'docs/PHASE_3A_SUPABASE.md')));
});
