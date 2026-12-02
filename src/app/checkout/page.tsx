import {Header} from '@/components/header';import {Footer} from '@/components/footer';
import {CheckoutForm} from '@/components/checkout-form';
import {cardEnabled,checkoutEnabled,commerceAdmin} from '@/lib/commerce/server';
import {assessLaunchReadiness} from '@/lib/commerce/launch-readiness';
export const metadata={title:'Checkout'};export const dynamic='force-dynamic';
export default async function Checkout(){
 let enabled=false;let shipping=0,threshold=0,shippingConfirmed=false;
 if(checkoutEnabled()){try{const db=commerceAdmin();const {data,error}=await db.from('store_settings').select('shipping_fee_lkr,free_shipping_threshold_lkr,shipping_policy,returns_policy,privacy_policy,terms_policy,contact_email,delivery_coverage,planned_payment_methods,shipping_fee_confirmed,policies_approved,inventory_verified,photography_verified').eq('id',1).single();if(!error && data){shippingConfirmed=data.shipping_fee_confirmed;shipping=data.shipping_fee_lkr;threshold=data.free_shipping_threshold_lkr;enabled=assessLaunchReadiness(data).ready;}}catch{/* Fail closed when settings unavailable */}}
 return <><Header/><main id="storefront-main"><CheckoutForm enabled={enabled} card={enabled && cardEnabled()} shippingFee={shipping} shippingConfirmed={shippingConfirmed} freeShippingThreshold={threshold}/></main><Footer/></>;
}
