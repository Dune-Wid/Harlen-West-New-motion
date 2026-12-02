import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseAdjustment, parseThreshold, stockStatus, InventoryInputError } from '../src/lib/supabase/inventory-validation.ts';

const validId = '3e103ec2-8b5d-4d58-9ee7-621c8ea7df66';
const validRequest = '3334d7db-2fca-4051-9d26-5d5bfcae170c';
const sql = readFileSync('supabase/migrations/20261104000100_harlen_west_inventory.sql','utf8');
const doc = readFileSync('docs/PHASE_3C3_INVENTORY.md','utf8');
const layout = readFileSync('src/app/admin/layout.tsx','utf8');
const shell = readFileSync('src/components/admin/admin-shell.tsx','utf8');
const css = readFileSync('src/app/admin/inventory.css','utf8');
const action = readFileSync('src/app/admin/(secured)/inventory/actions.ts','utf8');

test('valid signed change, reason and reference parse exactly',()=>{
  const input=parseAdjustment({variantId:validId,requestId:validRequest,delta:'-3',reason:'Damaged stock',reference:' QC-23 '});
  assert.equal(input.delta,-3);
  assert.equal(input.reason,'Damaged stock');
  assert.equal(input.reference,'QC-23');
});
test('reject zero, decimal, absurd or missing adjustment values',()=>{
  for(const delta of ['0','1.5','10001','-10001','abc','',null]){
    assert.throws(()=>parseAdjustment({variantId:validId,requestId:validRequest,delta,reason:'Stock received',reference:''}),InventoryInputError);
  }
});
test('reject unknown reason and non-UUID IDs',()=>{
  assert.throws(()=>parseAdjustment({variantId:'abc',requestId:validRequest,delta:'1',reason:'Stock received',reference:''}),InventoryInputError);
  assert.throws(()=>parseAdjustment({variantId:validId,requestId:validRequest,delta:'1',reason:'No',reference:''}),InventoryInputError);
});
test('threshold accepts 0..1000 and refuses anything else',()=>{
  assert.equal(parseThreshold({variantId:validId,requestId:validRequest,threshold:'5'}).threshold,5);
  for(const threshold of ['-1','1001','1.2',''])assert.throws(()=>parseThreshold({variantId:validId,requestId:validRequest,threshold}),InventoryInputError);
});
test('stock alerts depend on available quantity, not on_hand',()=>{
  assert.equal(stockStatus(10,9,5),'low');
  assert.equal(stockStatus(20,10,5),'ok');
  assert.equal(stockStatus(3,3,5),'out');
});
test('server actions recheck authorized staff and use only authenticated RPCs',()=>{
  assert.match(action,/requireStaff\(kind === 'threshold' \? \['owner', 'manager'\]/);
  assert.match(action,/client\.rpc\('hw_adjust_stock'/);
  assert.match(action,/client\.rpc\('hw_set_stock_threshold'/);
  assert.doesNotMatch(action,/service_role|SUPABASE_SECRET_KEY/i);
});
test('database disables direct stock writes and appends audit transactionally',()=>{
  assert.match(sql,/revoke all on table public\.inventory_levels, public\.inventory_adjustments from public, anon, authenticated/i);
  assert.match(sql,/grant select on table public\.inventory_levels, public\.inventory_adjustments to authenticated/i);
  assert.match(sql,/security definer set search_path = ''/i);
  assert.match(sql,/for update/i);
  assert.match(sql,/reserved/i);
  assert.match(sql,/request_id uuid not null unique/i);
  assert.match(sql,/insert into public\.inventory_adjustments/i);
});
test('catalogue button contrast correction and navigation included',()=>{
  assert.match(css,/a\.hw-catalog-button--navy/);
  assert.match(css,/color:#fffefa/);
  assert.match(layout,/import '\.\/inventory\.css'/);
  assert.match(shell,/href: '\/admin\/inventory'/);
});
test('documentation explicitly labels staging and rollback safety',()=>{
  assert.match(doc,/development/);
  assert.match(doc,/rollback\.mjs/);
  assert.match(doc,/no (automatic |live )?checkout/i);
});
