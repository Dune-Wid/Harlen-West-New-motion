import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { products, occasions, getProductBySlug, money } from '../src/lib/catalog.ts';

test('launch demo catalogue models the intended 12 designs and 34 colourways',()=>{
 assert.equal(products.length,12);
 assert.equal(products.reduce((n,p)=>n+p.colors.length,0),34);
 assert.equal(new Set(products.map(p=>p.slug)).size,products.length);
 assert.equal(new Set(products.map(p=>p.id)).size,products.length);
 assert.equal(new Set(products.map(p=>p.family)).size,5);
});
test('variant colours, IDs, images and sizes are valid',()=>{
 for(const p of products){
  assert.ok(p.id && p.slug && p.name && p.priceLkr>0);
  assert.ok(p.sizes.includes('M'));
  assert.ok(p.colors.length>=2);
  assert.ok(p.occasions.length>=1);
  assert.equal(new Set(p.colors.map(c=>c.name)).size,p.colors.length);
  for(const c of p.colors){assert.match(c.hex,/^#[a-fA-F0-9]{6}$/);assert.ok(existsSync(`public${c.image}`),`${c.image} missing`);}
  assert.equal(getProductBySlug(p.slug)?.id,p.id);
 }
});
test('occasion routes and prices are internally consistent',()=>{
 assert.deepEqual(occasions.map(o=>o.slug),['office','smart-casual','weekend']);
 for(const o of occasions)assert.ok(products.some(p=>p.occasions.includes(o.slug)));
 assert.equal(money(5900),'LKR 5,900');
});
