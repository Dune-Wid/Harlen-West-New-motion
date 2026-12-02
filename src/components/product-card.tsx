'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, ArrowUpRight } from 'lucide-react';
import { money, type Product } from '@/lib/catalog';
import { useStore } from './store-provider';

export function ProductCard({ product }: { product: Product }) {
  const [colourName, setColourName] = useState(product.colors[0].name);
  const selected = product.colors.find(colour => colour.name === colourName) ?? product.colors[0];
  const { wishIds, toggleWish, compareIds, toggleCompare } = useStore();
  const wished = wishIds.includes(product.id);
  const compared = compareIds.includes(product.id);
  const href = `/shop/${product.slug}?colour=${encodeURIComponent(selected.name)}`;
  const photo = selected.media?.[0] ?? selected.image;
  const inStock = product.sizes.some(size => selected.availability?.[size] !== false && (!selected.variants || Boolean(selected.variants[size])));

  return (
    <article className="product-card edition-product-card">
      <div className="product-card-image">
        <Link href={href} aria-label={`Explore ${product.name}`}>
          <Image key={photo} src={photo} alt={`${product.name} in ${selected.name}${selected.media?.length ? '' : ', concept image'}`} fill sizes="(max-width: 660px) 46vw, 27vw" unoptimized={!photo.startsWith('/')} />
        </Link>
        <button type="button" className={`wishlist-icon ${wished ? 'wishlist-icon--on' : ''}`} onClick={() => toggleWish(product.id)} aria-label={`${wished ? 'Remove' : 'Save'} ${product.name} ${wished ? 'from' : 'to'} wishlist`} aria-pressed={wished}><Heart size={19} strokeWidth={1.5} fill={wished ? 'currentColor' : 'none'} aria-hidden="true" /></button>
      </div>
      <div className="product-card-data">
        <div className="edition-card-title">
          <Link href={href} className="product-name">{product.name} <ArrowUpRight size={14} aria-hidden="true" /></Link>
          <span className="product-price">{money(product.priceLkr)}</span>
        </div>
        <div className="edition-card-colour" aria-live="polite">{selected.name}{!inStock && ' · Out of stock'}{!selected.media?.length && ' · Concept image'}</div>
        <div className="edition-card-actions">
          <div className="color-swatches" role="group" aria-label={`${product.name} colours`}>
            {product.colors.map(colour => (
              <button type="button" key={colour.name} onClick={() => setColourName(colour.name)} aria-label={`${colour.name} colour`} title={colour.name} aria-pressed={selected.name === colour.name} className="edition-card-swatch">
                <span style={{ backgroundColor: colour.hex }} />
              </button>
            ))}
          </div>
          <button type="button" className="compare-add" aria-pressed={compared} onClick={() => toggleCompare(product.id)}>{compared ? 'Comparing' : 'Compare'}</button>
        </div>
      </div>
    </article>
  );
}
