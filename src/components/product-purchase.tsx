'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight, Heart, Maximize2, Ruler, X } from 'lucide-react';
import type { Product } from '@/lib/catalog';
import { money } from '@/lib/catalog';
import { useStore } from './store-provider';
import { StorefrontDialog } from './storefront-dialog';

type GalleryImage = {src:string; alt:string};

export function ProductPurchase({product, initialColour}:{product:Product; initialColour?:string}){
  const [selected,setSelected]=useState(product.colors.find(colour => colour.name === initialColour) ?? product.colors[0]);
  const [size,setSize]=useState('');
  const [error,setError]=useState('');
  const touchStart = useRef<{ x: number; y: number }>(null);
  const [activePhoto,setActivePhoto]=useState(0);
  const [zoomed,setZoomed]=useState(false);
  const {addToBag,toggleWish,wishIds,catalogStatus}=useStore();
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
  const studioColour = selected.image.match(/^\/images\/colombo\/shirt-(white|blue|navy|sand|sage|charcoal|pink|stripe)\.webp$/)?.[1];
  const gallery:GalleryImage[] = hasRealPhotos
    ? (selected.media ?? []).slice(0,6).map((src,index)=>({src,alt:`${product.name}, ${selected.name} — photo ${index+1}`}))
    : [
      {src:selected.image,alt:`${product.name} in ${selected.name} — concept image`},
      ...(studioColour ? [{src:`/images/colombo/detail-${studioColour}.webp`,alt:`Collar detail in ${selected.name} — concept image`}] : [])
    ];

  function handleAdd(){
    if(!size || isSizeUnavailable(size)){
      setError('Choose an available size before adding to bag.');
      document.getElementById('size-selection')?.focus();
      return;
    }
    if(!addToBag(product.id,selected.name,size)) setError('This selection is unavailable. Refresh the page and choose again.');
  }
  function movePhoto(direction: number) {
    setActivePhoto(current => (current + gallery.length + direction) % gallery.length);
  }
  function chooseColour(colour:Product['colors'][number]){
    setSelected(colour);
    setSize('');
    setError('');
    setActivePhoto(0); // Keep the selected colour in the main frame.
  }

  return <div className="pdp-layout">
    <div className="pdp-gallery" aria-label={`Photos of ${product.name}`}>
      <div className="edition-gallery-primary" onTouchStart={event => {
        const point = event.touches[0];
        touchStart.current = { x: point.clientX, y: point.clientY };
      }} onTouchEnd={event => {
        const point = event.changedTouches[0];
        const start = touchStart.current;
        touchStart.current = null;
        if (start && Math.abs(point.clientX - start.x) > 45 && Math.abs(point.clientY - start.y) < 35) movePhoto(point.clientX < start.x ? 1 : -1);
      }} onTouchCancel={() => { touchStart.current = null; }}>
      <button type="button" className="pdp-main-photo" onClick={()=>setZoomed(true)} aria-label={`Enlarge ${gallery[activePhoto].alt}`}>
        <Image key={gallery[activePhoto].src} src={gallery[activePhoto].src} fill sizes="(max-width: 800px) 100vw, (max-width: 1200px) 55vw, 43vw" fetchPriority={activePhoto===0 ? 'high' : 'auto'} alt={gallery[activePhoto].alt} unoptimized={!gallery[activePhoto].src.startsWith('/')}/>
        <span className="gallery-expand"><Maximize2 size={16}/> ENLARGE</span>
      </button>
      {gallery.length > 1 && <div className="edition-gallery-arrows"><button type="button" aria-label="Previous photograph" onClick={() => movePhoto(-1)}><ChevronLeft size={18} /></button><button type="button" aria-label="Next photograph" onClick={() => movePhoto(1)}><ChevronRight size={18} /></button></div>}
      </div>
      <div className="pdp-gallery-rail" role="group" aria-label="Select product photograph">
        {gallery.map((photo,index)=><button type="button" key={photo.src} className={`pdp-thumbnail ${activePhoto===index?'pdp-thumbnail--active':''}`} onClick={()=>setActivePhoto(index)} aria-label={`View photo ${index+1}: ${photo.alt}`} aria-pressed={activePhoto===index}>
          <Image src={photo.src} fill sizes="(max-width: 800px) 24vw, 10vw" alt="" unoptimized={!photo.src.startsWith('/')}/>
        </button>)}
      </div>
      {!hasRealPhotos&&<span className="gallery-placeholder-note">CONCEPT PHOTOGRAPHY</span>}
    </div>
    <div className="purchase-panel">
      <span className="eyebrow eyebrow--gold">{product.family}</span>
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
              onClick={()=>{setSize(s);setError('')}}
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
        {error&&<p className="field-error" role="alert">{error}</p>}
        <Link className="size-link" href="/fit-guide"><Ruler size={16}/> Find your fit / Size guide</Link>
      </fieldset>
      <div className="purchase-actions"><button type="button" className="button button--dark" onClick={handleAdd} disabled={allSizesUnavailable || catalogStatus !== 'ready'}>{allSizesUnavailable ? 'OUT OF STOCK' : catalogStatus === 'loading' ? 'CHECKING AVAILABILITY…' : catalogStatus === 'error' ? 'CATALOGUE UNAVAILABLE' : 'ADD TO BAG'} <ArrowRight size={20}/></button>
        <button type="button" className={`wishlist-standalone ${wished?'wishlist-icon--on':''}`} onClick={()=>toggleWish(product.id)} aria-label={wished?'Remove from wishlist':'Save to wishlist'} aria-pressed={wished}><Heart size={19} fill={wished?'currentColor':'none'}/></button>
      </div>
      <div className="demo-warning">{hasRealPhotos?'Live availability is confirmed during checkout.':'Concept photography is shown until approved product images are uploaded. Live availability is confirmed during checkout.'}</div>
      <div className="pdp-accordions">
        <details><summary>DESIGN NOTES</summary><p>A clean silhouette, considered finishing and a modern approach to everyday dressing. Actual materials and specifications will be supplied after production samples are approved.</p></details>
        <details><summary>FABRIC & CARE</summary><p>Composition and wash instructions will appear here once confirmed by the manufacturer.</p><Link href="/care" className="edition-text-link">Read the shirt care guide</Link></details>
        <details><summary>DELIVERY & RETURNS</summary><div className="policy-actions"><Link href="/shipping" className="edition-text-link">Delivery information</Link><Link href="/returns" className="edition-text-link">Returns &amp; exchanges</Link></div></details>
      </div>
    </div>
    {zoomed&&<StorefrontDialog className="edition-lightbox-layer" label={`Enlarged ${product.name} photograph`} onDismiss={()=>setZoomed(false)}>
      <div className="pdp-lightbox-inner">
        <button type="button" className="pdp-lightbox-close" data-dialog-focus onClick={()=>setZoomed(false)} aria-label="Close enlarged photograph"><X size={23}/></button>
        <Image src={gallery[activePhoto].src} fill sizes="95vw" alt={gallery[activePhoto].alt} unoptimized/>
        <div className="pdp-lightbox-controls">{gallery.map((photo,i)=><button type="button" key={photo.src} aria-label={`Show enlarged photograph ${i+1}`} aria-pressed={activePhoto===i} onClick={()=>setActivePhoto(i)}>{i+1}</button>)}</div>
      </div>
    </StorefrontDialog>}
  </div>;
}
