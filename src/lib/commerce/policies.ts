import 'server-only';
import {commerceAdmin} from '@/lib/commerce/server';
export type PolicyKey='shipping_policy'|'returns_policy'|'privacy_policy'|'terms_policy';
export const policyLabels:Record<PolicyKey,string>={
  shipping_policy:'Delivery Information',returns_policy:'Returns & Exchanges',
  privacy_policy:'Privacy & Data Protection',terms_policy:'Terms of Purchase'
};
export async function getPublishedPolicy(key:PolicyKey){
  if (!process.env.SUPABASE_SECRET_KEY) return '';
  try {
    const client=commerceAdmin();
    const {data,error}=await client.from('store_settings').select(key).eq('id',1).maybeSingle();
    if (error) return '';
    const row=data as Record<string,unknown>|null;
    return typeof row?.[key]==='string'?row[key] as string:'';
  } catch { return ''; }
}
export async function getContactDetails(){
  if (!process.env.SUPABASE_SECRET_KEY) return {email:'',whatsapp:''};
  try {
    const client=commerceAdmin();
    const {data,error}=await client.from('store_settings').select('contact_email,whatsapp_number').eq('id',1).maybeSingle();
    if(error||!data) return {email:'',whatsapp:''};
    return {email:data.contact_email||'',whatsapp:data.whatsapp_number||''};
  } catch {return {email:'',whatsapp:''};}
}
export function policiesReady(settings:Record<string,unknown>|null|undefined){
  if(!settings)return false;
  const required=['shipping_policy','returns_policy','privacy_policy','terms_policy'];
  return required.every(k=>typeof settings[k]==='string' && (settings[k] as string).trim().length>=80)
    && typeof settings.contact_email==='string'
    && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settings.contact_email);
}
