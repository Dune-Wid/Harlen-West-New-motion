import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { normalizeSriLankaDistrict } from './sri-lanka-districts';

/** Strictly server-only: never reference from client components. */
export function commerceAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secret) throw new Error('Commerce needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY (server-only).');
  return createClient(url, secret, {auth:{autoRefreshToken:false,persistSession:false}});
}
export const checkoutEnabled = () => process.env.HW_ENABLE_CHECKOUT === 'true' && process.env.HW_CATALOG_SOURCE === 'supabase';
export const cardEnabled = () => checkoutEnabled() && process.env.HW_ENABLE_PAYHERE === 'true' &&
  Boolean(process.env.PAYHERE_MERCHANT_ID && process.env.PAYHERE_MERCHANT_SECRET && process.env.NEXT_PUBLIC_SITE_URL);

export type CheckoutItem = {variant_id:string;quantity:number};
export type Customer = {name:string;email:string;phone:string;address:{line1:string;line2:string;city:string;district:string;postal_code:string}};
export const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function validateCheckout(body:unknown): {requestId:string;paymentMethod:'cod'|'payhere';items:CheckoutItem[];customer:Customer} {
  if (!body || typeof body!=='object') throw new Error('Invalid checkout.');
  const b = body as Record<string,unknown>;
  if (typeof b.requestId!=='string' || !uuidPattern.test(b.requestId)) throw new Error('Invalid request ID.');
  if (b.paymentMethod!=='cod' && b.paymentMethod!=='payhere') throw new Error('Choose a supported payment method.');
  if (!Array.isArray(b.items) || b.items.length<1 || b.items.length>20) throw new Error('Your bag is empty or too large.');
  const items:CheckoutItem[] = b.items.map(i=>{
    if (!i || typeof i!=='object') throw new Error('Invalid item.');
    const item = i as Record<string,unknown>;
    if (typeof item.variant_id!=='string' || !uuidPattern.test(item.variant_id) || !Number.isInteger(item.quantity) || Number(item.quantity)<1 || Number(item.quantity)>20) throw new Error('Invalid quantity or size.');
    return {variant_id:item.variant_id,quantity:Number(item.quantity)};
  });
  const ids = new Set(items.map(i=>i.variant_id));
  if (ids.size!==items.length || items.reduce((s,i)=>s+i.quantity,0)>30) throw new Error('Duplicate or excessive items.');
  const c=b.customer;
  if (!c || typeof c!=='object') throw new Error('Provide delivery details.');
  const info = c as Record<string,unknown>;
  const a=info.address;
  if (!a || typeof a!=='object') throw new Error('Provide a complete delivery address.');
  const addr=a as Record<string,unknown>;
  const field=(o:Record<string,unknown>,k:string,max=120)=>typeof o[k]==='string'?(o[k] as string).trim().slice(0,max):'';
  const customer:Customer={name:field(info,'name'),email:field(info,'email',180),phone:field(info,'phone',20),address:{line1:field(addr,'line1',180),line2:field(addr,'line2',180),city:field(addr,'city',100),district:field(addr,'district',100),postal_code:field(addr,'postal_code',12)}};
  if (customer.name.length<2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email) || !/^[+0-9()\s-]{9,20}$/.test(customer.phone) || customer.address.line1.length<5 || customer.address.city.length<2 || customer.address.district.length<2) throw new Error('Check name, email, phone and shipping address.');
  const district = normalizeSriLankaDistrict(customer.address.district);
  if(!district) throw new Error('Choose a valid Sri Lankan delivery district.');
  customer.address.district = district;
  return {requestId:b.requestId,paymentMethod:b.paymentMethod,items,customer};
}

export async function shippingFee(subtotal?:number) {
  const db=commerceAdmin();
  const {data,error}=await db.from('store_settings').select('shipping_fee_lkr,free_shipping_threshold_lkr,shipping_fee_confirmed').eq('id',1).single();
  if (error || !data || !data.shipping_fee_confirmed) throw new Error('Shipping fee has not been approved.');
  const fee=data.shipping_fee_lkr as number;
  const min=data.free_shipping_threshold_lkr as number;
  return subtotal && min>0 && subtotal>=min?0:fee;
}
