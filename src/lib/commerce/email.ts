import 'server-only';
/** Optional transactional email. Requires an approved sender domain, API key and consent-aware policy. */
export async function sendOrderUpdate({email,reference,status,idempotencyKey}:{email:string;reference:string;status:string;idempotencyKey:string}){
 const key=process.env.RESEND_API_KEY,from=process.env.HW_EMAIL_FROM;
 if(!key||!from)return {sent:false,reason:'Email not configured'};
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return {sent:false,reason:'Invalid recipient'};
 try{
  const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json','Idempotency-Key':idempotencyKey},body:JSON.stringify({from,to:[email],subject:`HARLEN WEST · ${reference} · ${status}`,text:`Your HARLEN WEST order ${reference} is now ${status}. This email does not request card or banking details. If you need assistance, contact the store using its published support details.`}),signal:AbortSignal.timeout(5000)});
  if(!response.ok){console.error('[HW EMAIL] Delivery failed',{status:response.status});return {sent:false,reason:'Provider rejected request'}};
  return {sent:true};
 }catch{console.error('[HW EMAIL] Delivery unavailable');return {sent:false,reason:'Network unavailable'}}
}
