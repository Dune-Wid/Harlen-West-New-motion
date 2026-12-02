'use client';
import Image from 'next/image';
import Link from 'next/link';
import { Minus, Plus, X, ArrowRight } from 'lucide-react';
import { money } from '@/lib/catalog';
import { useStore } from './store-provider';
import { StorefrontDialog } from './storefront-dialog';
export function BagDrawer(){
  const {cart,bagOpen,setBagOpen,setQty,bagTotal,catalog,catalogStatus}=useStore();
  return bagOpen?<StorefrontDialog className="edition-drawer-layer" label="Shopping bag" onDismiss={()=>setBagOpen(false)}><div className="bag-drawer">
    <div className="drawer-heading"><h2 className="serif">Your bag ({cart.reduce((n,i)=>n+i.qty,0)})</h2><button data-dialog-focus onClick={()=>setBagOpen(false)} className="icon-button" aria-label="Close bag"><X/></button></div>
    <div className="bag-lines">{catalogStatus==='loading'?<p role="status">Loading your bag…</p>:catalogStatus==='error'?<p role="alert">The catalogue is temporarily unavailable.</p>:cart.length===0?<div className="empty-state"><h3 className="serif">Your next favourite is waiting.</h3><p>Explore the collection and discover your next essential.</p><Link href="/shop" className="button button--dark" onClick={()=>setBagOpen(false)}>Explore shirts <ArrowRight size={16}/></Link></div>:cart.map(item=>{
      const p=catalog.find(p=>p.id===item.productId);if(!p)return <div className="edition-unavailable" key={item.key}><p>A previously selected shirt is no longer available.</p><button className="text-button" type="button" onClick={()=>setQty(item.key,0)}>Remove unavailable shirt</button></div>;
      const color=p.colors.find(c=>c.name===item.color)??p.colors[0];
      return <div className="bag-line" key={item.key}><Image src={color.image} alt={p.name} width={110} height={132} unoptimized/><div><Link href={`/shop/${p.slug}`} onClick={()=>setBagOpen(false)}>{p.name}</Link><p className="muted">{item.color} / {item.size}</p><p>{money(p.priceLkr)}</p><div className="quantity"><button onClick={()=>setQty(item.key,item.qty-1)} aria-label="Remove one"><Minus size={13}/></button><span>{item.qty}</span><button onClick={()=>setQty(item.key,item.qty+1)} aria-label="Add one"><Plus size={13}/></button></div></div><button aria-label={`Remove ${p.name}`} onClick={()=>setQty(item.key,0)} className="remove-item"><X size={16}/></button></div>;
    })}</div>
    {catalogStatus==='ready'&&cart.length>0&&<div className="bag-bottom"><div className="bag-summary-line"><span>Subtotal</span><strong>{money(bagTotal)}</strong></div><p className="fineprint">Availability and shipping are confirmed during checkout.</p><Link href="/bag" onClick={()=>setBagOpen(false)} className="button button--dark">View your bag <ArrowRight size={16}/></Link><Link href="/checkout" className="editorial-link" onClick={()=>setBagOpen(false)}>PROCEED TO CHECKOUT <ArrowRight size={16}/></Link><button onClick={()=>setBagOpen(false)} className="text-button centered">Continue shopping</button></div>}
  </div></StorefrontDialog>:null;
}
