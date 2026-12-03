import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { CollectionCover } from '@/components/collection-cover';
import { ShopGrid } from '@/components/shop-grid';
import { occasions } from '@/lib/catalog';
import { getStorefrontProducts } from '@/lib/supabase/catalog-source';

type Props = { params: Promise<{ slug: string }> };
export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: occasions.find(occasion => occasion.slug === slug)?.label ?? 'Collection' };
}

export default async function Collection({ params }: Props) {
  const { slug } = await params;
  const occasion = occasions.find(item => item.slug === slug);
  if (!occasion) return notFound();

  const products = (await getStorefrontProducts()).filter(product => product.occasions.includes(occasion.slug));
  return (
    <><Header tone="navy" /><main id="storefront-main">
      <CollectionCover title={occasion.label} scene={occasion.slug} description={occasion.description} />
      <section className="shop-page-content edition-shop-content" id="collection-products" aria-label={`${occasion.label} shirts`}><ShopGrid initialOccasion={occasion.slug} items={products} /></section>
    </main><Footer /></>
  );
}
