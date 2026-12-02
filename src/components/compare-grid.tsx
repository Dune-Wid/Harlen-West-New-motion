'use client';

import Image from 'next/image';
import Link from 'next/link';
import { money, type Product } from '@/lib/catalog';
import { useStore } from './store-provider';

const rows: { label: string; value: (product: Product) => string }[] = [
  { label: 'Price', value: product => money(product.priceLkr) },
  { label: 'Fabric family', value: product => product.family },
  { label: 'Occasions', value: product => product.occasions.map(occasion => occasion.replace('-', ' ')).join(', ') },
  { label: 'Colours', value: product => product.colors.map(colour => colour.name).join(', ') },
];

export function CompareGrid() {
  const { compareIds, toggleCompare, catalog, catalogStatus } = useStore();
  const products = compareIds.flatMap(id => catalog.find(product => product.id === id) ?? []);
  return (
    <section className="section-container minimalist-page compare-shell">
      <h1 className="display-heading">Compare shirts.</h1>
      <p>Compare up to three designs by fabric family, price and occasion.</p>
      {catalogStatus === 'loading' ? <p role="status">Loading shirts…</p> : catalogStatus === 'error' ? <p role="alert">The catalogue is temporarily unavailable.</p> : products.length ? (
        <div className="edition-compare" tabIndex={0} role="region" aria-label="Shirt comparison">
          <table>
            <caption className="sr-only">Selected shirts and their details</caption>
            <thead><tr><th scope="col">Shirt</th>{products.map(product => (
              <th scope="col" key={product.id}>
                <Image src={product.colors[0].image} alt="" width={180} height={225} unoptimized />
                <Link href={`/shop/${product.slug}`}>{product.name}</Link>
                <button className="text-button" type="button" onClick={() => toggleCompare(product.id)} aria-label={`Remove ${product.name} from comparison`}>Remove</button>
              </th>
            ))}</tr></thead>
            <tbody>{rows.map(row => (
              <tr key={row.label}><th scope="row">{row.label}</th>{products.map(product => <td key={product.id}>{row.value(product)}</td>)}</tr>
            ))}</tbody>
          </table>
        </div>
      ) : <div className="empty-state"><p>Choose shirts using the Compare control on product cards.</p><Link href="/shop" className="button button--dark">Browse shirts</Link></div>}
    </section>
  );
}
