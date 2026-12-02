'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { ProductCard } from './product-card';
import { useStore } from './store-provider';

export function WishlistGrid() {
  const { wishIds, catalog, catalogStatus } = useStore();
  const saved = wishIds.flatMap(id => catalog.find(product => product.id === id) ?? []);

  return (
    <section className="section-container minimalist-page">
      <div className="section-heading edition-commerce-heading"><h1 className="display-heading">Wishlist.</h1><Link href="/shop" className="edition-text-link">Continue shopping <ArrowUpRight size={17} aria-hidden="true" /></Link></div>
      {catalogStatus === 'loading' ? <p role="status">Loading saved shirts…</p> : catalogStatus === 'error' ? <p role="alert">Your saved shirts will be available when the catalogue reconnects.</p> : saved.length ? (
        <div className="featured-grid">{saved.map(product => <ProductCard key={product.id} product={product} />)}</div>
      ) : <div className="empty-state"><p>Use the heart on a shirt to save it here.</p></div>}
    </section>
  );
}
