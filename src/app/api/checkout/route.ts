import {NextRequest,NextResponse} from 'next/server';
import {cardEnabled,checkoutEnabled,commerceAdmin,shippingFee,validateCheckout} from '@/lib/commerce/server';
import {sendOrderUpdate} from '@/lib/commerce/email';
import {payhereFields} from '@/lib/commerce/payhere';
import {assessLaunchReadiness} from '@/lib/commerce/launch-readiness';
export const runtime='nodejs'; export const dynamic='force-dynamic';
export async function POST(req:NextRequest){
 try {
  if(!checkoutEnabled()) return NextResponse.json({error:'Checkout is not enabled. Contact the store.'},{status:503});
  const origin=req.headers.get('origin');
  if(!origin || new URL(origin).origin!==req.nextUrl.origin) return NextResponse.json({error:'Origin not allowed'},{status:403});
  if(Number(req.headers.get('content-length')||0)>12000)return NextResponse.json({error:'Payload too large'},{status:413});
  const raw=await req.text();
  if(Buffer.byteLength(raw,'utf8')>12000)return NextResponse.json({error:'Payload too large'},{status:413});
  const payload=validateCheckout(JSON.parse(raw));
  if(payload.paymentMethod==='payhere' && !cardEnabled())return NextResponse.json({error:'Online payment is not enabled.'},{status:400});
  const db=commerceAdmin();
  // Shipping and all item prices are computed on server or inside the transactional RPC.
  const {data:settings,error:settingsError}=await db.from('store_settings').select('shipping_fee_lkr,free_shipping_threshold_lkr,shipping_policy,returns_policy,privacy_policy,terms_policy,contact_email,delivery_coverage,planned_payment_methods,shipping_fee_confirmed,policies_approved,inventory_verified,photography_verified').eq('id',1).single();
  if(settingsError || !settings || !assessLaunchReadiness(settings).ready)return NextResponse.json({error:'Store policies and delivery configuration are not ready yet.'},{status:503});
  const {data:rows,error:stockError}=await db.from('product_variants').select('id,price_lkr:product_colorways(products(price_lkr))').in('id',payload.items.map(i=>i.variant_id));
  // Never use client-provided prices. RPC still independently checks stock and sums prices.
  if(stockError || !rows || rows.length!==payload.items.length) return NextResponse.json({error:'Please review your bag.'},{status:400});
  const totals=rows.reduce((sum,row)=>{
   const item=payload.items.find(i=>i.variant_id===row.id)!;
   const color=row.price_lkr as unknown as {products:{price_lkr:number}|null}|null;
   return sum+(color?.products?.price_lkr??0)*item.quantity;
  },0);
  if(totals<=0)return NextResponse.json({error:'Unable to price all items.'},{status:400});
  const fee=(settings.free_shipping_threshold_lkr>0&&totals>=settings.free_shipping_threshold_lkr)?0:settings.shipping_fee_lkr;
  const {data,error}=await db.rpc('hw_place_order',{p_request_id:payload.requestId,p_payment_method:payload.paymentMethod,p_customer:payload.customer,p_items:payload.items,p_delivery_lkr:fee});
  if(error){console.error('[HW CHECKOUT] Refused:',{code:error.code,message:error.message});return NextResponse.json({error:error.code==='23514'?'A size is unavailable or out of stock. Please adjust your bag.':'Unable to place order. Check your details.'},{status:409});}
  const result=data as {id:string;reference:string;token:string};
  if(payload.paymentMethod==='payhere'){
   const {data:order,error:readError}=await db.from('orders').select('total_lkr').eq('id',result.id).single();
   if(readError || !order)throw new Error('Could not verify order amount.');
   const payment=payhereFields({...result,total:order.total_lkr,customer:payload.customer});
   return NextResponse.json({...result,payment},{headers:{'Cache-Control':'no-store'}});
  }
  // Delivery failure is non-fatal; the durable order is authoritative.
  await sendOrderUpdate({email:payload.customer.email,reference:result.reference,status:'received — awaiting confirmation',idempotencyKey:'order-created-'+result.id});
  return NextResponse.json(result,{headers:{'Cache-Control':'no-store'}});
 }catch(err){
  console.error('[HW CHECKOUT]',err instanceof Error?err.message:'Unexpected error');
  return NextResponse.json({error:err instanceof Error && /Invalid|Check|Provide|Duplicate|Quantity/.test(err.message)?err.message:'Checkout temporarily unavailable.'},{status:400});
 }
}
