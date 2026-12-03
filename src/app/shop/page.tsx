import type { Metadata } from 'next';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { CollectionCover } from '@/components/collection-cover';
import { ShopGrid } from '@/components/shop-grid';
import { getStorefrontProducts } from '@/lib/supabase/catalog-source';

export const metadata: Metadata = { title: 'The Collection' };
export const dynamic = 'force-dynamic';

export default async function Shop() {
  const products = await getStorefrontProducts();
  return (
    <><Header tone="navy" /><main id="storefront-main">
      <CollectionCover title="The shirt" accent="collection." />
      <section className="shop-page-content edition-shop-content" id="collection-products" aria-label="Shirt catalogue"><ShopGrid items={products} /></section>
    </main><Footer /></>
  );
}
