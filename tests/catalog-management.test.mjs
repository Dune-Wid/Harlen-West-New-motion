import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {
  parseProduct, parseColor, parseVariant, CatalogInputError,
} from '../src/lib/supabase/catalog-validation.ts';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=(name)=>readFileSync(path.join(root,name),'utf8');
const migration=read('supabase/migrations/20261102000300_harlen_west_catalog_admin.sql');
const actions=read('src/app/admin/(secured)/catalog/actions.ts');
const editor=read('src/app/admin/(secured)/catalog/[id]/page.tsx');

function form(fields) {
  const f=new FormData();
  for(const [k,v] of Object.entries(fields)) Array.isArray(v) ? v.forEach(i=>f.append(k,i)) : f.set(k,String(v));
  return f;
}
const validProduct={name:'Signature Oxford',slug:'signature-oxford',family:'Oxford',description:'Test',price_lkr:'6500',occasions:['office','weekend'],is_featured:'on'};

test('product validation accepts real product inputs',()=>{
  const data=parseProduct(form(validProduct));
  assert.equal(data.slug,'signature-oxford');
  assert.equal(data.price_lkr,6500);
  assert.deepEqual(data.occasions,['office','weekend']);
  assert.equal(data.is_featured,true);
});
test('reject invalid slug, family, price and occasions',()=>{
  for(const wrong of [{slug:'../admin'},{family:'Electronics'},{price_lkr:'-10'},{price_lkr:'12.5'},{occasions:['office','office']},{occasions:['nightlife']}]) {
    assert.throws(()=>parseProduct(form({...validProduct,...wrong})),CatalogInputError);
  }
});
test('colorway validation checks image path, swatch and order',()=>{
  const good={name:'White',hex:'#F7F2E8',image_path:'/images/product-white.webp',sort_order:'2',is_active:'on'};
  assert.equal(parseColor(form(good)).is_active,true);
  for(const bad of [{hex:'#xyz'},{image_path:'https://evil.site/x.jpg'},{image_path:'/images/../../secret.png'},{sort_order:'-1'}]) {
    assert.throws(()=>parseColor(form({...good,...bad})),CatalogInputError);
  }
});
test('variant validation normalizes SKU and limits size',()=>{
  assert.deepEqual(parseVariant(form({size:'M',sku:'hw-oxf-white-m',is_active:'on'})),{size:'M',sku:'HW-OXF-WHITE-M',is_active:true});
  assert.throws(()=>parseVariant(form({size:'XXXL',sku:'HW-ITEM-XXXL'})),CatalogInputError);
  assert.throws(()=>parseVariant(form({size:'M',sku:'bad space'})),CatalogInputError);
});
test('Phase 3C SQL restricts writes to staff + denies browser inventory/order reads',()=>{
  for(const name of ['products','product_colorways','product_variants']) {
    assert.match(migration,new RegExp(`alter table public\\.${name} enable row level security`));
    assert.match(migration,new RegExp(`revoke all on public\\.products, public\\.product_colorways, public\\.product_variants from anon, authenticated`));
  }
  assert.match(migration,/security definer set search_path = ''/);
  assert.match(migration,/sm\.role in \('owner', 'manager'\)/);
  assert.doesNotMatch(migration,/grant (?:insert|update|delete) on public\.inventory_levels to authenticated/i);
  assert.doesNotMatch(migration,/grant delete on/i);
  assert.match(migration,/revoke all on public\.inventory_levels, public\.orders, public\.order_items from authenticated/);
  assert.match(migration,/grant select, insert, update on public\.products, public\.product_colorways, public\.product_variants to authenticated/);
  assert.match(migration,/create policy "Staff update products"/);
  assert.match(migration,/create policy "Staff update colours"/);
  assert.match(migration,/create policy "Staff update sizes"/);
});
test('server actions verify staff before mutation and use user-scoped RLS client',()=>{
  assert.match(actions,/await requireStaff\(\['owner','manager'\]\)/);
  assert.match(actions,/const client = await createAdminClient\(\)/);
  assert.doesNotMatch(actions,/service_role|SUPABASE_SECRET|SERVICE_ROLE/i);
  assert.match(actions,/\.eq\('updated_at', revision\)/);
  assert.match(actions,/old\.product_id !== id|color\.product_id !== id/);
  assert.match(actions,/variant\.colorway_id !== colorId/);
  assert.match(actions,/is_published: false/);
  assert.match(actions,/archived_at:new Date\(\)\.toISOString\(\)/);
  assert.doesNotMatch(actions,/\.delete\(/);
});
test('schema supports draft publishing, archived data and zero-stock variants',()=>{
  assert.match(migration,/new\.is_published := false/);
  assert.match(migration,/Cannot publish without an active colourway and size/);
  assert.match(migration,/insert into public\.inventory_levels\(variant_id,on_hand,reserved\)/);
  assert.match(editor,/PUBLISH PRODUCT/);
  assert.match(editor,/ARCHIVE PRODUCT/);
  assert.match(editor,/ADD SIZE/);
});
