import {createHash, timingSafeEqual} from 'node:crypto';
const md5=(value:string)=>createHash('md5').update(value).digest('hex').toUpperCase();
export function payhereCheckoutHash(merchantId:string,orderRef:string,amount:number,secret:string){
 return md5(merchantId+orderRef+amount.toFixed(2)+'LKR'+md5(secret));
}
export function validPayhereNotification(form:URLSearchParams,secret:string,merchantId:string){
 const fields=['merchant_id','order_id','payhere_amount','payhere_currency','status_code','md5sig'];
 if (fields.some(field=>!form.get(field))) return false;
 if(form.get('merchant_id')!==merchantId || form.get('payhere_currency')!=='LKR')return false;
 const expected=md5(merchantId+form.get('order_id')!+form.get('payhere_amount')!+form.get('payhere_currency')!+form.get('status_code')!+md5(secret));
 const signed=form.get('md5sig')!.toUpperCase();
 return /^[0-9A-F]{32}$/.test(signed) && timingSafeEqual(Buffer.from(expected),Buffer.from(signed));
}
export function payhereFields(input:{id:string;reference:string;total:number;customer:{name:string;email:string;phone:string;address:{line1:string;line2:string;city:string}};token:string}){
 const merchantId=process.env.PAYHERE_MERCHANT_ID;
 const secret=process.env.PAYHERE_MERCHANT_SECRET;
 const base=process.env.NEXT_PUBLIC_SITE_URL;
 if(!merchantId || !secret || !base || !/^https:\/\//.test(base))throw new Error('PayHere requires approved merchant credentials and an HTTPS public site URL.');
 const root=base.replace(/\/$/,''); const name=input.customer.name.trim().split(/\s+/);
 return {url:process.env.PAYHERE_SANDBOX==='false'?'https://www.payhere.lk/pay/checkout':'https://sandbox.payhere.lk/pay/checkout',fields:{
 merchant_id:merchantId,return_url:`${root}/order/confirmation?token=${input.token}`,cancel_url:`${root}/order/confirmation?token=${input.token}`,notify_url:`${root}/api/payhere/notify`,
 first_name:name[0]??'Customer',last_name:name.slice(1).join(' ')||'-',email:input.customer.email,
 phone:input.customer.phone,address:input.customer.address.line1,city:input.customer.address.city,country:'Sri Lanka',
 order_id:input.reference,items:'HARLEN WEST order '+input.reference,currency:'LKR',amount:input.total.toFixed(2),
 hash:payhereCheckoutHash(merchantId,input.reference,input.total,secret)
 }};
}
