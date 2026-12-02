'use client';
import {useEffect,useState} from 'react';import Link from 'next/link';import {CheckCircle2,Clock,ArrowRight} from 'lucide-react';
type Status={public_reference:string;status:string;payment_status:string;payment_method:string;total_lkr:number;created_at:string};
export function OrderConfirmation({token}:{token:string}){
 const [value,setValue]=useState<Status|null>(null),[error,setError]=useState('');
 useEffect(()=>{if(!token)return;let cancel=false;async function load(){try{const r=await fetch('/api/order-status?token='+encodeURIComponent(token),{cache:'no-store'});const body=await r.json();if(!r.ok)throw new Error(body.error);if(!cancel)setValue(body)}catch(e){if(!cancel)setError(e instanceof Error?e.message:'Unable to load order')}}load();return()=>{cancel=true}},[token]);
 const displayError=token?error:'Missing order reference.';
 return <section className="order-confirmation" aria-live="polite"><span className="eyebrow eyebrow--gold">HARLEN WEST / YOUR ORDER</span>{displayError?<><h1>ORDER NOT FOUND</h1><p>{displayError}</p></>:!value?<><h1>CHECKING YOUR ORDER</h1><p>Confirming the latest status securely.</p></>:<><div className="order-confirm-icon">{value.status==='cancelled'?<Clock size={35}/>:<CheckCircle2 size={35}/>}</div><h1>{value.status==='cancelled'?'ORDER CANCELLED':value.payment_status==='pending'?'PAYMENT PENDING':'THANK YOU FOR YOUR ORDER.'}</h1><p>Reference <strong>{value.public_reference}</strong></p><p>Order status: <strong>{value.status}</strong> · Payment status: <strong>{value.payment_status}</strong></p><p>Total: <strong>LKR {value.total_lkr.toLocaleString('en-LK')}</strong></p><p>{value.payment_method==='cod'?'You selected Cash on Delivery. Your order is awaiting staff confirmation.':'Card payments must be verified by the payment provider; returning to this page does not confirm payment.'}</p></>}
 <Link href="/shop" className="checkout-back">CONTINUE EXPLORING <ArrowRight size={16}/></Link></section>;
}
