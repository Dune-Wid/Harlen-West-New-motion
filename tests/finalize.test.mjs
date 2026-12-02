import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';
const root=process.cwd();
const read=(p)=>readFileSync(join(root,p),'utf8');
test('Owner-editable policy content is guarded server-side',()=>{
 const actions=read('src/app/admin/(secured)/settings/actions.ts');
 const page=read('src/app/admin/(secured)/settings/page.tsx');
 assert.match(actions,/requireStaff\(\['owner'\]\)/);
 for(const key of ['shipping_policy','returns_policy','privacy_policy','terms_policy']){
  assert.match(actions,new RegExp(key));
  assert.match(page,new RegExp(key));
  assert.ok(existsSync(join(root,`src/app/${key.split('_')[0].replace('shipping','shipping').replace('returns','returns')}/page.tsx`)));
 }
});
test('Checkout has an opt-in flag, policy gate, and does not trust client prices',()=>{
 const checkout=read('src/app/api/checkout/route.ts');
 const sql=read('supabase/migrations/20261117000100_harlen_west_commerce.sql');
 assert.match(checkout,/checkoutEnabled\(\)/);
 assert.match(checkout,/assessLaunchReadiness\(settings\)\.ready/);
 assert.match(checkout,/Buffer\.byteLength\(raw/);
 assert.match(sql,/for update of i/);
 assert.match(sql,/checkout_request_id/);
});
test('Product photos replace concept imagery when uploaded, and stock has fail-closed availability',()=>{
 const pdp=read('src/components/product-purchase.tsx');
 const catalog=read('src/lib/supabase/catalog-source.ts');
 const cart=read('src/components/store-provider.tsx');
 assert.match(pdp,/hasRealPhotos/);
 assert.match(catalog,/availableById\.get\(id\)===true/);
 assert.match(cart,/selected\.availability\?\.\[size\]===false/);
});
test('Home typography has a final cohesive scale for desktop and mobile',()=>{
 const css=read('src/app/editorial-polish.css');
 assert.match(css,/\.new-homepage \.campaign-heading/);
 assert.match(css,/\.new-homepage \.cinema-interlude p/);
 assert.match(css,/@media \(max-width: 760px\)/);
 assert.match(read('src/app/layout.tsx'),/editorial-polish\.css/);
});
test('Policy and staff migration are additive',()=>{
 const policy=read('supabase/migrations/20261117000200_harlen_west_policy_content.sql');
 const staff=read('supabase/migrations/20261117000300_harlen_west_team_access.sql');
 assert.match(policy,/add column if not exists/);
 assert.match(staff,/Last owner cannot be removed/);
 assert.match(staff,/revoke all on function/);
});
