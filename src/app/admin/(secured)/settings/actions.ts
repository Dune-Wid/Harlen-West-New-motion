'use server';
import {revalidatePath} from 'next/cache';import {redirect} from 'next/navigation';
import {requireStaff} from '@/lib/supabase/admin-server';import {commerceAdmin} from '@/lib/commerce/server';
export async function saveStoreSettings(form:FormData){
 await requireStaff(['owner']);
 const fee=Number(form.get('shipping_fee_lkr')),threshold=Number(form.get('free_shipping_threshold_lkr'));
 if(!Number.isInteger(fee)||fee<0||fee>100000||!Number.isInteger(threshold)||threshold<0||threshold>5000000)throw new Error('Invalid delivery settings.');
 const safe=(key:string,max:number)=>String(form.get(key)??'').trim().slice(0,max);
 const content=(key:string)=>{
   const value=String(form.get(key)??'').trim();
   if(value.length>12000)throw new Error('Policy content must be under 12,000 characters.');
   return value;
 };
 const db=commerceAdmin();const {error}=await db.from('store_settings').update({
   shipping_fee_lkr:fee,free_shipping_threshold_lkr:threshold,
   delivery_coverage:'sri_lanka_nationwide',planned_payment_methods:'cod_and_payhere',
   shipping_fee_confirmed:form.get('shipping_fee_confirmed')==='on',
   policies_approved:form.get('policies_approved')==='on',
   inventory_verified:form.get('inventory_verified')==='on',
   photography_verified:form.get('photography_verified')==='on',
   contact_email:safe('contact_email',180),whatsapp_number:safe('whatsapp_number',20),
   checkout_message:safe('checkout_message',300),
   shipping_policy:content('shipping_policy'),returns_policy:content('returns_policy'),
   privacy_policy:content('privacy_policy'),terms_policy:content('terms_policy'),
   updated_at:new Date().toISOString()}).eq('id',1);
 if(error)throw new Error('Unable to update shipping settings.');
 for(const path of ['/checkout','/shipping','/returns','/privacy','/terms','/contact'])revalidatePath(path);redirect('/admin/settings?notice=Saved');
}
