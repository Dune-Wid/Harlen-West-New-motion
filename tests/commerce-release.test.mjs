import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';import {createRequire} from 'node:module';
import path from 'node:path';import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=(v)=>readFileSync(path.join(root,v),'utf8');
test('all commerce routes exist',()=>{
 for(const f of ['src/app/checkout/page.tsx','src/app/api/checkout/route.ts','src/app/api/catalog/route.ts','src/app/api/order-status/route.ts','src/app/api/payhere/notify/route.ts','src/app/order/confirmation/page.tsx'])assert.ok(existsSync(path.join(root,f)),f);
});
test('checkout is opt-in, validates origin and never accepts browser prices',()=>{
 const src=read('src/app/api/checkout/route.ts');assert.match(src,/checkoutEnabled\(\)/);assert.match(src,/headers\.get\('origin'\)/);assert.match(src,/hw_place_order/);assert.doesNotMatch(src,/body\.price/);
});
test('commerce migration is transactional with server-only order creation and atomic reservations',()=>{
 const sql=read('supabase/migrations/20261117000100_harlen_west_commerce.sql');assert.match(sql,/begin;/i);assert.match(sql,/commit;/i);assert.match(sql,/auth\.role\(\) <> 'service_role'/);assert.match(sql,/for update of i/i);assert.match(sql,/reserved=reserved\+v_row.qty/);assert.match(sql,/grant execute on function public\.hw_place_order.*to service_role/i);
});
test('private data cannot be read by normal shoppers',()=>{const sql=read('supabase/migrations/20261117000100_harlen_west_commerce.sql');assert.match(sql,/revoke all on public\.orders,public\.order_items from anon,authenticated/);assert.match(sql,/HW staff read orders/);assert.match(sql,/HW public sees active media/);});
test('PayHere webhook verifies merchant signature, currency and total before applying payment',()=>{
 const src=read('src/app/api/payhere/notify/route.ts');assert.match(src,/validPayhereNotification/);assert.match(src,/order\.total_lkr/);assert.match(src,/hw_apply_payment_event/);
});
test('admin order, media, team and settings all enforce staff roles',()=>{
 for(const f of ['src/app/admin/(secured)/orders/actions.ts','src/app/admin/(secured)/media/actions.ts','src/app/admin/(secured)/team/actions.ts','src/app/admin/(secured)/settings/actions.ts'])assert.match(read(f),/await requireStaff\(/,f);
});
test('customer cart uses actual catalog and variant identifiers for checkout',()=>{
 assert.match(read('src/components/store-provider.tsx'),/api\/catalog/);assert.match(read('src/components/checkout-form.tsx'),/\.variants\?\.\[item\.size\]/);
});
test('indexing and checkout disabled by default in example environment',()=>{
 const env=read('.env.example');assert.match(env,/HW_ENABLE_CHECKOUT=false/);assert.match(env,/HW_ENABLE_INDEXING=false/);assert.match(env,/HW_ENABLE_PAYHERE=false/);
});
test('homepage responsive typography scales down on phones',()=>{
 const css=read('src/app/motion-edition.css');assert.match(css,/@media \(max-width: 760px\)[\s\S]*?\.edition-hero h1 \{ font-size: clamp\(/);
});
test('public policy pages display owner-supplied terms or an explicit pending state',()=>{
 for(const p of ['shipping','returns','privacy','terms']){const src=read(`src/app/${p}/page.tsx`);assert.match(src,/PolicyPage/);}
 assert.match(read('src/components/policy-page.tsx'),/POLICY PENDING/);
 assert.match(read('src/app/contact/page.tsx'),/CONTACT DETAILS PENDING/);
});
