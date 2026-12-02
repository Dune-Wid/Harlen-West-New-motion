'use client';
import {useMemo,useRef,useState} from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {ArrowLeft,ArrowRight,CheckCircle2,LockKeyhole} from 'lucide-react';
import {useStore} from './store-provider';
import {money} from '@/lib/catalog';
import {SRI_LANKA_DISTRICTS} from '@/lib/commerce/sri-lanka-districts';
type PaymentPayload={url:string;fields:Record<string,string>};
export function CheckoutForm({enabled,card,shippingFee,shippingConfirmed,freeShippingThreshold}:{enabled:boolean;card:boolean;shippingFee:number;shippingConfirmed:boolean;freeShippingThreshold:number}){
 const {cart,catalog,bagTotal,clearBag,catalogReady}=useStore();
 const id=useRef<string|null>(null);const [busy,setBusy]=useState(false);const [error,setError]=useState('');
 const [payment,setPayment]=useState<'cod'|'payhere'>('cod');
 const delivery=freeShippingThreshold>0 && bagTotal>=freeShippingThreshold?0:shippingFee;
 const items=useMemo(()=>cart.map(i=>({item:i,product:catalog.find(p=>p.id===i.productId)})),[cart,catalog]);
 async function place(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();setError(''); if(!enabled){setError('Orders are not enabled yet.');return;}
  if(!catalogReady){setError('Product catalogue is not available.');return;}
  const built=items.map(({item,product})=>({variant_id:product?.colors.find(c=>c.name===item.color)?.variants?.[item.size]??'',quantity:item.qty}));
  if(built.some(i=>!i.variant_id)){setError('One or more bag items are no longer available. Please choose the size again.');return;}
  const form=new FormData(e.currentTarget);
  const text=(k:string)=>String(form.get(k)??'').trim();
  const requestId=id.current??crypto.randomUUID();id.current=requestId;
  setBusy(true);
  try{
   const response=await fetch('/api/checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({requestId,paymentMethod:payment,items:built,customer:{name:text('name'),email:text('email'),phone:text('phone'),address:{line1:text('line1'),line2:text('line2'),city:text('city'),district:text('district'),postal_code:text('postal_code')}}})});
   const result=await response.json();
   if(!response.ok)throw new Error(result.error??'Unable to process checkout.');
   if(result.payment){const p=result.payment as PaymentPayload;const redirectForm=document.createElement('form');redirectForm.method='POST';redirectForm.action=p.url;for(const [key,value] of Object.entries(p.fields)){const input=document.createElement('input');input.name=key;input.value=value;input.type='hidden';redirectForm.appendChild(input)}document.body.appendChild(redirectForm);redirectForm.submit();return;}
   clearBag();window.location.href=`/order/confirmation?token=${encodeURIComponent(result.token)}`;
  }catch(e){setError(e instanceof Error?e.message:'Unable to place order.');setBusy(false)}
 }
 return <div className="checkout-shell"><div className="checkout-intro"><span className="eyebrow eyebrow--gold">HARLEN WEST / SECURE CHECKOUT</span><h1>THE FINAL DETAILS.</h1><p>One last step between you and your new wardrobe.</p></div>
 <div className="checkout-layout"><form className="checkout-panel" onSubmit={place}><h2>01 / CONTACT & DELIVERY</h2><div className="checkout-fields"><label className="checkout-wide">Full name<input required name="name" autoComplete="name" maxLength={120} minLength={2}/></label><label>Email<input name="email" required type="email" autoComplete="email" maxLength={180}/></label><label>Phone<input name="phone" type="tel" required autoComplete="tel" maxLength={20} placeholder="07XXXXXXXX"/></label><label className="checkout-wide">Address line 1<input name="line1" required autoComplete="address-line1" maxLength={180}/></label><label className="checkout-wide">Address line 2 (optional)<input name="line2" autoComplete="address-line2" maxLength={180}/></label><label>City<input name="city" required autoComplete="address-level2" maxLength={100}/></label><label>District<select name="district" required defaultValue=""><option value="" disabled>Select district</option>{SRI_LANKA_DISTRICTS.map(d=><option key={d} value={d}>{d}</option>)}</select></label><label>Postal code<input name="postal_code" autoComplete="postal-code" maxLength={12}/></label></div><h2>02 / PAYMENT</h2><div className="checkout-options"><label className="checkout-radio"><input type="radio" name="method" checked={payment==='cod'} onChange={()=>setPayment('cod')}/> Cash on Delivery <small>Pay when your order arrives</small></label>{card&&<label className="checkout-radio"><input type="radio" name="method" checked={payment==='payhere'} onChange={()=>setPayment('payhere')}/> Card payment (PayHere) <small>Secure provider-hosted payment page</small></label>}</div><p className="checkout-legal">Orders are processed using the delivery and exchange policies published on this site. We do not store card numbers.</p>{!enabled&&<p className="checkout-note">Checkout is disabled until the real delivery fee, product photography, physical stock and business policies are confirmed. This is a development preview.</p>}{error&&<p role="alert" className="checkout-error">{error}</p>}<button className="checkout-submit" disabled={busy||!enabled||!cart.length||!catalogReady} type="submit"><LockKeyhole size={16}/>{busy?'PLACING ORDER…':`PLACE ORDER · ${shippingConfirmed?money(bagTotal+delivery):'TOTAL PENDING'}`}<ArrowRight size={17}/></button><Link href="/bag" className="checkout-back"><ArrowLeft size={16}/> Return to bag</Link></form>
 <aside className="checkout-summary"><span className="eyebrow">YOUR SELECTION</span>{items.map(({item,product})=>product?<div className="checkout-item" key={item.key}><Image width={76} height={94} src={product.colors.find(c=>c.name===item.color)?.image||'/images/product-white.webp'} unoptimized alt=""/><div><strong>{product.name}</strong><p>{item.color} / {item.size} · Qty {item.qty}</p><span>{money(product.priceLkr*item.qty)}</span></div></div>:null)}<div className="checkout-totals"><div><span>Subtotal</span><span>{money(bagTotal)}</span></div><div><span>Delivery</span><span>{!shippingConfirmed?'To be confirmed':delivery===0?'Free':money(delivery)}</span></div><div className="checkout-total"><strong>Total</strong><strong>{shippingConfirmed?money(bagTotal+delivery):'TOTAL PENDING'}</strong></div></div><p><CheckCircle2 size={15}/> Size and availability verified when you place your order.</p></aside></div></div>;
}
