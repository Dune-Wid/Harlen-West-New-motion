import {NextRequest,NextResponse} from 'next/server';
import {commerceAdmin,uuidPattern} from '@/lib/commerce/server';
export const runtime='nodejs'; export const dynamic='force-dynamic';
export async function GET(req:NextRequest){
 const token=req.nextUrl.searchParams.get('token');
 if(!token || !uuidPattern.test(token))return NextResponse.json({error:'Invalid confirmation token'},{status:400});
 try{
  const db=commerceAdmin();
  const {data,error}=await db.from('orders').select('public_reference,status,payment_status,payment_method,total_lkr,created_at').eq('checkout_token',token).maybeSingle();
  if(error || !data)return NextResponse.json({error:'Order not found'},{status:404});
  return NextResponse.json(data,{headers:{'Cache-Control':'no-store'}});
 }catch{return NextResponse.json({error:'Order status unavailable'},{status:503});}
}
