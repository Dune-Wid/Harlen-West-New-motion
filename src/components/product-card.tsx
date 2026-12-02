'use client';
import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, ArrowUpRight } from 'lucide-react';
import type { Product } from '@/lib/catalog';
import { money } from '@/lib/catalog';
import { useStore } from './store-provider';
export function ProductCard({product}: {product:Product}) {
 const [selected,setSelected]=useState(product.colors[0]);
 const {wishIds,toggleWish,compareIds,toggleCompare}=useStore();const wished=wishIds.includes(product.id);
 return <article className="product-card">
   <div className="product-card-image"><Link href={`/shop/${product.slug}`} aria-label={`Explore ${product.name}`}><Image src={selected.image} alt={`${product.name} in ${selected.name}, concept product photograph`} width={500} height={600} unoptimized/></Link>
   <button className={`wishlist-icon ${wished?'wishlist-icon--on':''}`} onClick={()=>toggleWish(product.id)} aria-label={`${wished?'Remove':'Save'} ${product.name} ${wished?'from':'to'} wishlist`} aria-pressed={wished}><Heart size={19} strokeWidth={1.5} fill={wished?'currentColor':'none'}/></button></div>
   <div className="product-card-data"><Link href={`/shop/${product.slug}`} className="product-name">{product.name} <ArrowUpRight size={14}/></Link><span className="product-price">{money(product.priceLkr)}</span>
   <div className="color-swatches" role="group" aria-label={`${product.name} colours`}>{product.colors.map(c=><button key={c.name} onClick={()=>setSelected(c)} aria-label={`${c.name} colour`} title={c.name} aria-pressed={selected.name===c.name} className={selected.name===c.name?'swatch swatch--active':'swatch'} style={{'--swatch':c.hex} as React.CSSProperties}/>)}<button type="button" className="compare-add" aria-pressed={compareIds.includes(product.id)} onClick={()=>toggleCompare(product.id)}>{compareIds.includes(product.id)?'✓ ADDED TO COMPARE':'+ COMPARE'}</button></div></div>
 </article>;
}
