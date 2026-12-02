import {NextRequest,NextResponse} from 'next/server';
import {commerceAdmin} from '@/lib/commerce/server';
import {sendOrderUpdate} from '@/lib/commerce/email';
import {validPayhereNotification} from '@/lib/commerce/payhere';
export const runtime='nodejs'; export const dynamic='force-dynamic';
export async function POST(req:NextRequest){
 const secret=process.env.PAYHERE_MERCHANT_SECRET,merchant=process.env.PAYHERE_MERCHANT_ID;
 if(!secret||!merchant||process.env.HW_ENABLE_PAYHERE!=='true')return new NextResponse('Disabled',{status:503});
 if(Number(req.headers.get('content-length')||0)>20000)return new NextResponse('Too large',{status:413});
 const data=new URLSearchParams(await req.text());
 if(!validPayhereNotification(data,secret,merchant))return new NextResponse('Invalid signature',{status:403});
 const reference=data.get('order_id')||'';
 const amount=Number(data.get('payhere_amount'));
 if(!/^HW-[0-9A-F]{12}$/.test(reference)||!Number.isFinite(amount))return new NextResponse('Bad request',{status:400});
 const db=commerceAdmin();
 const {data:order,error}=await db.from('orders').select('total_lkr,payment_method').eq('public_reference',reference).maybeSingle();
 if(error||!order||order.payment_method!=='payhere'||amount.toFixed(2)!==order.total_lkr.toFixed(2))return new NextResponse('Order/amount mismatch',{status:403});
 const status=Number(data.get('status_code'));
 if(![2,0,-1,-2,-3].includes(status))return new NextResponse('Bad status',{status:400});
 const {error:rpcError}=await db.rpc('hw_apply_payment_event',{p_reference:reference,p_status_code:status,p_payment_id:(data.get('payment_id')||'').slice(0,150)});
 if(rpcError){console.error('[HW PAYHERE] Needs reconciliation:',{ref:reference,code:rpcError.code});return new NextResponse('Manual reconciliation required',{status:409});}
 if(status===2){const {data:current}=await db.from('orders').select('id,guest_email').eq('public_reference',reference).single();if(current?.guest_email)await sendOrderUpdate({email:current.guest_email,reference,status:'payment confirmed',idempotencyKey:'payment-confirmed-'+current.id});}
 return new NextResponse('OK',{status:200});
}
