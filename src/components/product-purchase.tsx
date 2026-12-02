'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Heart, Maximize2, Ruler, X } from 'lucide-react';
import type { Product } from '@/lib/catalog';
import { money } from '@/lib/catalog';
import { useStore } from './store-provider';

type GalleryImage = {src:string; alt:string};

export function ProductPurchase({product}:{product:Product}){
  const [selected,setSelected]=useState(product.colors[0]);
  const [size,setSize]=useState('');
  const [error,setError]=useState(false);
  const [activePhoto,setActivePhoto]=useState(0);
  const [zoomed,setZoomed]=useState(false);
  const {addToBag,toggleWish,wishIds}=useStore();
  const wished=wishIds.includes(product.id);
  // A colourway can lack a size entirely, or have an active SKU with zero stock.
  const isSizeUnavailable = (requestedSize:string) => Boolean(
    (selected.variants && !selected.variants[requestedSize]) ||
    selected.availability?.[requestedSize] === false
  );
  const unavailableSizes = product.sizes.filter(isSizeUnavailable);
  const allSizesUnavailable = product.sizes.length > 0 && unavailableSizes.length === product.sizes.length;

  // Real uploaded images take priority. Concept styling is used only until a
  // colourway has its own product photos; never silently mix other colours.
  const hasRealPhotos = Boolean(selected.media?.length);
  const gallery:GalleryImage[] = hasRealPhotos
    ? (selected.media ?? []).slice(0,6).map((src,index)=>({src,alt:`${product.name}, ${selected.name} — photo ${index+1}`}))
    : [
      {src:selected.image,alt:`${product.name} in ${selected.name} — concept image`},
      {src:product.detailImage??'/images/editorial-blue.webp',alt:`Illustrative ${product.name} styling`},
      {src:'/images/craft.webp',alt:'Illustrative collar and fabric construction detail'}
    ];

  useEffect(()=>{
    if(!zoomed)return;
    const handleKey=(event:KeyboardEvent)=>{if(event.key==='Escape')setZoomed(false)};
    document.addEventListener('keydown',handleKey);
    return ()=>document.removeEventListener('keydown',handleKey);
  },[zoomed]);

  function handleAdd(){
    if(!size){setError(true);document.getElementById('size-selection')?.focus();return;}
    if(isSizeUnavailable(size)){setError(true);return;}
    addToBag(product.id,selected.name,size);
  }
  function chooseColour(colour:Product['colors'][number]){
    setSelected(colour);
    setSize('');
    setActivePhoto(0); // Keep the selected colour in the main frame.
  }

  return <div className="pdp-layout">
    <div className="pdp-gallery" aria-label={`Photos of ${product.name}`}>
      <button type="button" className="pdp-main-photo" onClick={()=>setZoomed(true)} aria-label={`Enlarge ${gallery[activePhoto].alt}`}>
        <Image key={gallery[activePhoto].src} src={gallery[activePhoto].src} fill sizes="(max-width: 800px) 100vw, (max-width: 1200px) 55vw, 43vw" priority={activePhoto===0} alt={gallery[activePhoto].alt} unoptimized/>
        <span className="gallery-expand"><Maximize2 size={16}/> ENLARGE</span>
      </button>
      <div className="pdp-gallery-rail" role="group" aria-label="Select product photograph">
        {gallery.map((photo,index)=><button type="button" key={index} className={`pdp-thumbnail ${activePhoto===index?'pdp-thumbnail--active':''}`} onClick={()=>setActivePhoto(index)} aria-label={`View photo ${index+1}: ${photo.alt}`} aria-pressed={activePhoto===index}>
          <Image src={photo.src} fill sizes="(max-width: 800px) 32vw, 17vw" alt="" unoptimized/>
          <span className="pdp-photo-number">0{index+1}</span>
        </button>)}
      </div>
      {!hasRealPhotos&&<span className="gallery-placeholder-note">CONCEPT PHOTOGRAPHY</span>}
    </div>
    <div className="purchase-panel">
      <span className="eyebrow eyebrow--gold">THE ESSENTIAL EDIT / {product.family.toUpperCase()}</span>
      <h1 className="display-heading">{product.name}</h1>
      <p className="pdp-price">{money(product.priceLkr)}</p>
      <p className="pdp-description">{product.description}</p>
      <div className="pdp-selection"><div className="selector-label">COLOUR <span>{selected.name}</span></div>
        <div className="color-swatches color-swatches--large" role="group" aria-label="Choose shirt colour">
          {product.colors.map(c=><button type="button" onClick={()=>chooseColour(c)} key={c.name} aria-label={`Select ${c.name}`} aria-pressed={selected.name===c.name} title={c.name} className={selected.name===c.name?'swatch swatch--active':'swatch'} style={{'--swatch':c.hex} as React.CSSProperties}/>)}
        </div>
      </div>
      <fieldset className="pdp-selection size-fieldset" id="size-selection" tabIndex={-1}>
        <legend>SIZE</legend>
        <div className="sizes-grid" aria-label={`Choose an available size for ${selected.name}`}>
          {product.sizes.map(s=>{
            const unavailable = isSizeUnavailable(s);
            return <button
              key={s}
              type="button"
              disabled={unavailable}
              aria-label={`${s} — ${unavailable ? 'out of stock' : 'available'}`}
              aria-pressed={size===s}
              className={`size-button ${size===s?'active':''} ${unavailable?'size-button--unavailable':''}`.trim()}
              onClick={()=>{setSize(s);setError(false)}}
            >
              <span className="size-button-value">{s}</span>
              {unavailable&&<span className="size-button-status">OUT OF STOCK</span>}
            </button>;
          })}
        </div>
        {unavailableSizes.length>0&&<p className="size-availability-note" role="status">
          {allSizesUnavailable
            ? `All sizes are currently out of stock in ${selected.name}. Please try another colour.`
            : 'Sizes labelled OUT OF STOCK are currently unavailable in this colour.'}
        </p>}
        {error&&<p className="field-error" role="alert">Choose an available size before adding to bag.</p>}
        <Link className="size-link" href="/fit-guide"><Ruler size={16}/> Find your fit / Size guide</Link>
      </fieldset>
      <div className="purchase-actions"><button type="button" className="button button--dark" onClick={handleAdd} disabled={allSizesUnavailable}>{allSizesUnavailable?'OUT OF STOCK':'ADD TO BAG'} <ArrowRight size={20}/></button>
        <button type="button" className={`wishlist-standalone ${wished?'wishlist-icon--on':''}`} onClick={()=>toggleWish(product.id)} aria-label={wished?'Remove from wishlist':'Save to wishlist'} aria-pressed={wished}><Heart size={19} fill={wished?'currentColor':'none'}/></button>
      </div>
      <div className="demo-warning">{hasRealPhotos?'Live availability is confirmed during checkout.':'Concept photography is shown until approved product images are uploaded. Live availability is confirmed during checkout.'}</div>
      <div className="pdp-accordions">
        <details><summary>DESIGN NOTES</summary><p>A clean silhouette, considered finishing and a modern approach to everyday dressing. Actual materials and specifications will be supplied after production samples are approved.</p></details>
        <details><summary>FABRIC & CARE</summary><p>Composition, wash instructions and care recommendations will appear here once confirmed by the manufacturer.</p></details>
        <details><summary>DELIVERY & RETURNS</summary><p>Delivery estimates, coverage, charges and return terms will be published after the logistics policies are finalized.</p></details>
      </div>
    </div>
    {zoomed&&<div className="pdp-lightbox" role="presentation" onClick={()=>setZoomed(false)}>
      <div className="pdp-lightbox-inner" role="dialog" aria-modal="true" aria-label={`Enlarged ${product.name} photograph`} onClick={event=>event.stopPropagation()}>
        <button type="button" className="pdp-lightbox-close" onClick={()=>setZoomed(false)} aria-label="Close enlarged photograph"><X size={23}/></button>
        <Image src={gallery[activePhoto].src} fill sizes="95vw" alt={gallery[activePhoto].alt} unoptimized/>
        <div className="pdp-lightbox-controls">{gallery.map((photo,i)=><button type="button" key={i} aria-pressed={activePhoto===i} onClick={()=>setActivePhoto(i)}>{i+1}</button>)}</div>
      </div>
    </div>}
  </div>;
}
