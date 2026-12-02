'use client';
import { useMemo, useState } from 'react';
import type { Product, Occasion, ShirtFamily } from '@/lib/catalog';
import { ProductCard } from './product-card';
import { SlidersHorizontal, X } from 'lucide-react';

export function ShopGrid({items,initialOccasion}:{items:Product[];initialOccasion?:Occasion}){
 const [family,setFamily]=useState<string>('All');
 const [colour,setColour]=useState<string>('All');
 const [sort,setSort]=useState<string>('featured');
 const [mobileFilters,setMobileFilters]=useState(false);
 const families:ShirtFamily[]=['Poplin','Oxford','Twill','Linen','Stripe'];
 const filtered=useMemo(()=>items.filter(p=>(family==='All'||p.family===family)&&(colour==='All'||p.colors.some(c=>c.name===colour))).sort((a,b)=>sort==='low'?a.priceLkr-b.priceLkr:sort==='high'?b.priceLkr-a.priceLkr:0),[items,family,colour,sort]);
 const colours=Array.from(new Set(items.flatMap(p=>p.colors.map(c=>c.name))));
 const controls=<><div className="filters-head">REFINE YOUR EDIT <button className="text-button" onClick={()=>{setFamily('All');setColour('All')}}>Clear all</button></div><fieldset className="filter-group"><legend>SHIRT FAMILY</legend>{['All',...families].map(f=><label key={f}><input type="radio" name="family" checked={family===f} onChange={()=>setFamily(f)}/><span>{f==='All'?'All shirts':f}</span></label>)}</fieldset><fieldset className="filter-group"><legend>COLOUR</legend><div className="filter-colours">{['All',...colours].map(c=><button className={colour===c?'filter-pill selected':'filter-pill'} onClick={()=>setColour(c)} key={c}>{c}</button>)}</div></fieldset><p className="filters-notice">Sizes are selected on the product page. Availability is verified at checkout.</p></>;
 return <div className="shop-layout"><aside className="shop-sidebar" aria-label="Product filters">{controls}</aside><div className="shop-listings"><div className="shop-toolbar"><span>{filtered.length} DESIGNS <span className="muted">· curated collection</span></span><div className="toolbar-actions"><button className="filter-mobile-toggle" onClick={()=>setMobileFilters(true)}><SlidersHorizontal size={16}/> FILTER</button><label>SORT BY <select value={sort} onChange={e=>setSort(e.target.value)} aria-label="Sort products"><option value="featured">Featured</option><option value="low">Price: Low to High</option><option value="high">Price: High to Low</option></select></label></div></div>
 {filtered.length?<div className="shop-products-grid">{filtered.map(p=><ProductCard product={p} key={p.id}/>)}</div>:<div className="empty-state"><h2 className="serif">Nothing in this edit.</h2><p>Try a different fabric or colour.</p><button className="button button--dark" onClick={()=>{setFamily('All');setColour('All')}}>Clear filters</button></div>}</div>
 {mobileFilters&&<div className="layer-overlay" onClick={()=>setMobileFilters(false)} role="presentation"><aside className="mobile-filter-sheet" role="dialog" aria-modal="true" aria-label="Filters" onClick={e=>e.stopPropagation()}><div className="drawer-heading"><span className="serif">Filter shirts</span><button className="icon-button" onClick={()=>setMobileFilters(false)} aria-label="Close filters"><X/></button></div>{controls}<button className="button button--dark" onClick={()=>setMobileFilters(false)}>Show {filtered.length} shirts</button></aside></div>}
 </div>;
}
