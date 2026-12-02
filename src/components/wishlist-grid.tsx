'use client';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useStore } from './store-provider';
import { ProductCard } from './product-card';
export function WishlistGrid(){const {wishIds,catalog}=useStore();const items=catalog.filter(p=>wishIds.includes(p.id));return <section className="section-container minimalist-page"><span className="eyebrow">YOUR EDIT</span><h1 className="display-heading">Saved shirts.</h1>{items.length?<div className="shop-products-grid wishlist-grid">{items.map(p=><ProductCard key={p.id} product={p}/>)}</div>:<div className="empty-state"><p>No shirts saved yet. Use the heart on any shirt to add it here.</p><Link href="/shop" className="button button--dark">EXPLORE SHIRTS <ArrowRight size={17}/></Link></div>}</section>}
