'use client';

import { useId, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { SlidersHorizontal, X } from 'lucide-react';
import type { Product, Occasion } from '@/lib/catalog';
import { ProductCard } from './product-card';
import { StorefrontDialog } from './storefront-dialog';

type Filters = { family: string; colour: string; sort: string };
const defaults: Filters = { family: '', colour: '', sort: 'featured' };

export function ShopGrid({ items, initialOccasion }: { items: Product[]; initialOccasion?: Occasion }) {
  const params = useSearchParams();
  const [mobileFilters, setMobileFilters] = useState(false);
  const families = Array.from(new Set(items.map(product => product.family)));
  const colours = Array.from(new Set(items.flatMap(product => product.colors.map(colour => colour.name))));
  const family = families.find(option => option === params.get('family')) ?? defaults.family;
  const colour = colours.find(option => option === params.get('colour')) ?? defaults.colour;
  const sortParam = params.get('sort');
  const sort = sortParam === 'low' || sortParam === 'high' ? sortParam : defaults.sort;
  const filtered = useMemo(() => items
    .filter(product => (!family || product.family === family) && (!colour || product.colors.some(option => option.name === colour)))
    .sort((a, b) => sort === 'low' ? a.priceLkr - b.priceLkr : sort === 'high' ? b.priceLkr - a.priceLkr : Number(b.featured) - Number(a.featured)),
  [items, family, colour, sort]);

  function update(changes: Partial<Filters>) {
    const url = new URL(window.location.href);
    for (const key of Object.keys(changes) as (keyof Filters)[]) {
      const value = changes[key];
      if (value && value !== defaults[key]) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    window.history.replaceState(null, '', url);
  }

  const filterProps = {
    families, colours, family, colour, update,
    clear: () => update({ family: '', colour: '' }),
  };

  return (
    <div className="shop-layout edition-shop-layout">
      <aside className="shop-sidebar" aria-label="Product filters"><FilterControls {...filterProps} /></aside>
      <div className="shop-listings">
        <div className="shop-toolbar">
          <span role="status">{filtered.length} {filtered.length === 1 ? 'design' : 'designs'}{initialOccasion ? ' in this edit' : ''}</span>
          <div className="toolbar-actions">
            <button className="filter-mobile-toggle" type="button" onClick={() => setMobileFilters(true)} aria-haspopup="dialog"><SlidersHorizontal size={16} aria-hidden="true" /> Filter</button>
            <label>Sort by <select value={sort} onChange={event => update({ sort: event.target.value })} aria-label="Sort products">
              <option value="featured">Featured</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
            </select></label>
          </div>
        </div>
        {filtered.length > 0 ? (
          <div className="shop-products-grid">{filtered.map(product => <ProductCard product={product} key={product.id} />)}</div>
        ) : (
          <div className="empty-state">
            <h2 className="serif">{items.length ? 'Nothing in this edit.' : 'No shirts are available in this edit.'}</h2>
            {items.length > 0 && <><p>Try a different fabric or colour.</p><button className="button button--dark" type="button" onClick={filterProps.clear}>Clear filters</button></>}
          </div>
        )}
      </div>
      {mobileFilters && (
        <StorefrontDialog className="edition-filter-layer" label="Filters" onDismiss={() => setMobileFilters(false)}>
          <div className="mobile-filter-sheet">
            <div className="drawer-heading"><h2 className="serif">Filter shirts</h2><button data-dialog-focus type="button" className="icon-button" onClick={() => setMobileFilters(false)} aria-label="Close filters"><X /></button></div>
            <FilterControls {...filterProps} />
            <button className="button button--dark" type="button" onClick={() => setMobileFilters(false)}>Show {filtered.length} {filtered.length === 1 ? 'shirt' : 'shirts'}</button>
          </div>
        </StorefrontDialog>
      )}
    </div>
  );
}

function FilterControls({ families, colours, family, colour, update, clear }: {
  families: string[];
  colours: string[];
  family: string;
  colour: string;
  update: (changes: Partial<Filters>) => void;
  clear: () => void;
}) {
  const familyName = useId();

  return (
    <>
      <div className="filters-head">Filters <button type="button" className="text-button" onClick={clear}>Clear all</button></div>
      <fieldset className="filter-group">
        <legend>Fabric</legend>
        {['', ...families].map(option => (
          <label key={option}><input type="radio" name={familyName} checked={family === option} onChange={() => update({ family: option })} /><span>{option || 'All fabrics'}</span></label>
        ))}
      </fieldset>
      <fieldset className="filter-group">
        <legend>Colour</legend>
        <div className="filter-colours">{['', ...colours].map(option => (
          <button type="button" aria-pressed={colour === option} className={colour === option ? 'filter-pill selected' : 'filter-pill'} key={option} onClick={() => update({ colour: option })}>{option || 'All colours'}</button>
        ))}</div>
      </fieldset>
    </>
  );
}
