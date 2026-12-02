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

const looks = [
  { href: '/collections/office', label: 'Office', image: '/images/campaign/portrait-white.webp', alt: 'White shirt beside warm stone architecture' },
  { href: '/collections/smart-casual', label: 'Smart Casual', image: '/images/campaign/portrait-blue.webp', alt: 'Blue shirt in late-afternoon light' },
  { href: '/collections/weekend', label: 'Weekend', image: occasionScenes.weekend.image, alt: occasionScenes.weekend.alt },
];

async function FeaturedShirts() {
  const products = await getStorefrontProducts().catch(() => null);
  if (!products) return <p className="edition-section edition-essentials">Featured shirts are temporarily unavailable.</p>;
  const featured = products.filter(product => product.featured).slice(0, 4);
  if (!featured.length) return null;

  return (
    <section className="edition-section edition-essentials" aria-labelledby="essentials-title">
      <div className="edition-section-heading">
        <h2 id="essentials-title">The modern essentials</h2>
        <Link href="/shop" className="edition-text-link">Shop all shirts <ArrowUpRight size={17} aria-hidden="true" /></Link>
      </div>
      <div className="featured-grid">{featured.map(product => <ProductCard key={product.id} product={product} />)}</div>
    </section>
  );
}

export default function Home() {
  return (
    <div className="homepage-shell edition-home">
      <Header onHero />
      <main id="storefront-main">
        <CampaignHero />
        <div className="edition-signature">
          <Image src="/brand/signature-device.png" alt="" width={92} height={29} unoptimized />
          <p>Quiet confidence. Considered detail.</p>
        </div>
        <OccasionEditorial />
        <Suspense fallback={<p className="edition-section edition-essentials" role="status">Loading featured shirts…</p>}><FeaturedShirts /></Suspense>
        <section className="edition-craft" aria-labelledby="craft-title">
          <div className="edition-craft-photo">
            <Image src="/images/campaign/craft-detail-v8.webp" alt="Concept photograph of a shirt collar and placket" fill sizes="(max-width: 760px) 100vw, 52vw" />
          </div>
          <div className="edition-craft-copy">
            <h2 id="craft-title">The art of <em>the detail.</em></h2>
            <p>The line of a collar. The way fabric falls. The feeling of finding your fit.</p>
            <Link href="/fit-guide" className="edition-text-link">Explore the fit guide <ArrowUpRight size={17} aria-hidden="true" /></Link>
            <CraftStudy />
          </div>
        </section>
        <section className="edition-section edition-lookbook" aria-labelledby="lookbook-title">
          <div className="edition-section-heading">
            <h2 id="lookbook-title">The lookbook</h2>
            <p>Three ways to wear the collection.</p>
          </div>
          <div className="edition-looks">
            {looks.map(look => (
              <figure key={look.href}>
                <Link href={look.href}>
                  <div className="edition-look-image"><Image src={look.image} alt={look.alt} fill sizes="(max-width: 600px) 92vw, 45vw" /></div>
                  <figcaption>{look.label} <ArrowUpRight size={17} aria-hidden="true" /></figcaption>
                </Link>
              </figure>
            ))}
          </div>
          <p className="edition-photo-note">Concept campaign photography</p>
        </section>
        <section className="edition-story" aria-labelledby="story-title">
          <h2 id="story-title">Confidence, <em>without the noise.</em></h2>
          <div>
            <p>HARLEN WEST is a menswear label taking shape in Sri Lanka. A well-considered shirt should feel at home in every part of your day.</p>
            <Link href="/about" className="edition-text-link">Our story <ArrowUpRight size={17} aria-hidden="true" /></Link>
          </div>
        </section>
        <section className="edition-finale" aria-labelledby="finale-title">
          <Image className="edition-finale-image" src="/images/campaign/hero-city.webp" alt="" fill sizes="100vw" />
          <div>
            <Image src="/brand/wordmark-ivory.png" alt="HARLEN WEST" width={235} height={28} unoptimized />
            <h2 id="finale-title">Your next chapter.</h2>
            <Link href="/shop" className="edition-hero-link">Explore collection <ArrowUpRight size={18} aria-hidden="true" /></Link>
          </div>
        </section>
      </main>
      <Suspense><Footer /></Suspense>
    </div>
  );
}
