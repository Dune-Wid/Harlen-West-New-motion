import { Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { ProductCard } from '@/components/product-card';
import { CampaignHero } from '@/components/campaign-hero';
import { OccasionEditorial, occasionScenes } from '@/components/occasion-editorial';
import { CraftStudy } from '@/components/craft-study';
import { getStorefrontProducts } from '@/lib/supabase/catalog-source';

export const dynamic = 'force-dynamic';

async function FeaturedShirts() {
  const products = await getStorefrontProducts().catch(() => null);
  if (!products) return <p className="edition-section">Featured shirts are temporarily unavailable.</p>;
  const featured = products.filter(product => product.featured).slice(0, 4);
  if (!featured.length) return null;

  return (
    <section className="edition-section edition-essentials" aria-labelledby="essentials-title">
      <div className="edition-section-heading">
        <h2 id="essentials-title">The shirt collection</h2>
        <Link href="/shop" className="edition-text-link">View all shirts <ArrowUpRight size={17} aria-hidden="true" /></Link>
      </div>
      <div className="featured-grid">{featured.map(product => <ProductCard key={product.id} product={product} />)}</div>
    </section>
  );
}

export default function Home() {
  return (
    <div className="edition-home">
      <Header />
      <main id="storefront-main">
        <CampaignHero />
        <nav className="occasion-index" aria-label="Shop by occasion">
          <span>Shop by occasion</span>
          {Object.entries(occasionScenes).map(([slug, scene]) =>
            <Link href={`/collections/${slug}`} key={slug}>{scene.label}<ArrowUpRight size={15} aria-hidden="true" /></Link>)}
        </nav>
        <Suspense fallback={<p className="edition-section" role="status">Loading featured shirts…</p>}><FeaturedShirts /></Suspense>
        <OccasionEditorial />
        <section className="edition-craft" aria-labelledby="craft-title">
          <div className="edition-craft-copy">
            <p className="colombo-kicker">Fabric study</p>
            <h2 id="craft-title">Under the <em>collar.</em></h2>
            <p>A close look at the collar, button and weave. Open the illustrated study to turn the cloth and see how it catches the light.</p>
            <Link href="/fit-guide" className="edition-text-link">Find your fit <ArrowUpRight size={17} aria-hidden="true" /></Link>
          </div>
          <CraftStudy />
        </section>
        <section className="edition-story edition-finale" aria-labelledby="story-title">
          <Image src="/brand/signature-device.png" alt="" width={90} height={32} unoptimized />
          <h2 id="story-title">A label taking shape <em>in Sri Lanka.</em></h2>
          <Link href="/about" className="edition-text-link">Our story <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </section>
      </main>
      <Suspense><Footer /></Suspense>
    </div>
  );
}
