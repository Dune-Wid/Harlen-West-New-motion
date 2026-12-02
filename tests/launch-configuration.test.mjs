import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {assessLaunchReadiness} from '../src/lib/commerce/launch-readiness.ts';
import {normalizeSriLankaDistrict,SRI_LANKA_DISTRICTS} from '../src/lib/commerce/sri-lanka-districts.ts';
import {payhereCheckoutHash,validPayhereNotification} from '../src/lib/commerce/payhere.ts';
import {createHash} from 'node:crypto';

const approved = () => ({
  shipping_fee_lkr:420,free_shipping_threshold_lkr:0,shipping_fee_confirmed:true,
  policies_approved:true,inventory_verified:true,photography_verified:true,
  delivery_coverage:'sri_lanka_nationwide',planned_payment_methods:'cod_and_payhere',
  contact_email:'help@example.com',
  shipping_policy:'Shipping methods, prices, coverage and estimated delivery dates are described clearly and fully in this customer policy statement.',
  returns_policy:'Returns policy contains complete instructions, conditions, timeframes and contact methods and has been reviewed by the owner.',
  privacy_policy:'Privacy policy describes the data collected, purposes, retention, providers and privacy contact channels in detail.',
  terms_policy:'Purchasing terms explain purchase confirmations, payment methods, delivery, cancellations, warranties and customer contact information.'
});

test('launch is blocked when fee is not explicitly confirmed',()=>{
  assert.equal(assessLaunchReadiness({...approved(),shipping_fee_lkr:0,shipping_fee_confirmed:false}).ready,false);
});
test('explicit free shipping can be approved intentionally',()=>{
  assert.equal(assessLaunchReadiness({...approved(),shipping_fee_lkr:0,shipping_fee_confirmed:true}).ready,true);
});
test('concept photography and unverified stock prevent checkout',()=>{
  assert.equal(assessLaunchReadiness({...approved(),photography_verified:false}).ready,false);
  assert.equal(assessLaunchReadiness({...approved(),inventory_verified:false}).ready,false);
});
test('unapproved or template-like policies prevent checkout',()=>{
  assert.equal(assessLaunchReadiness({...approved(),policies_approved:false}).ready,false);
  assert.equal(assessLaunchReadiness({...approved(),terms_policy:'['+'YOUR REGISTERED NAME'+'] '+ approved().terms_policy}).ready,false);
});
test('missing contact information or shipping coverage prevents checkout',()=>{
  assert.equal(assessLaunchReadiness({...approved(),contact_email:''}).ready,false);
  assert.equal(assessLaunchReadiness({...approved(),delivery_coverage:'select_districts'}).ready,false);
});
test('all 25 Sri Lankan districts exist and normalize case',()=>{
  assert.equal(SRI_LANKA_DISTRICTS.length,25);
  assert.equal(normalizeSriLankaDistrict(' gampaha '),'Gampaha');
  assert.equal(normalizeSriLankaDistrict('somewhere'),undefined);
});
test('PayHere payment checksum uses official LKR format',()=>{
  const md5 = value => createHash('md5').update(value).digest('hex').toUpperCase();
  const merchant='123456',ref='HW-000000000001',total=7290,secret='test-secret';
  assert.equal(payhereCheckoutHash(merchant,ref,total,secret),md5(merchant+ref+'7290.00'+'LKR'+md5(secret)));
});
test('PayHere valid signed callback is accepted, tampered/foreign callback rejected',()=>{
  const md5 = value => createHash('md5').update(value).digest('hex').toUpperCase();
  const merchant='123456',ref='HW-000000000001',secret='test-secret',amount='7290.00',status='2';
  const params=new URLSearchParams({merchant_id:merchant,order_id:ref,payhere_amount:amount,payhere_currency:'LKR',status_code:status});
  params.set('md5sig',md5(merchant+ref+amount+'LKR'+status+md5(secret)));
  assert.equal(validPayhereNotification(params,secret,merchant),true);
  params.set('payhere_amount','7291.00');
  assert.equal(validPayhereNotification(params,secret,merchant),false);
  params.set('payhere_amount',amount);params.set('payhere_currency','USD');
  assert.equal(validPayhereNotification(params,secret,merchant),false);
});
test('Server and checkout page both enforce business readiness',()=>{
  const api=readFileSync(new URL('../src/app/api/checkout/route.ts',import.meta.url),'utf8');
  const page=readFileSync(new URL('../src/app/checkout/page.tsx',import.meta.url),'utf8');
  assert.match(api,/assessLaunchReadiness\(settings\)\.ready/);
  assert.match(page,/assessLaunchReadiness\(data\)\.ready/);
});
