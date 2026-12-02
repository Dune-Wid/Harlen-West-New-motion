import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

export const occasionScenes = {
  office: {
    label: 'Office',
    image: '/images/campaign/office-editorial.webp',
    alt: 'Pale shirt and tailored trousers in architectural afternoon light',
    caption: 'For the working day.',
  },
  'smart-casual': {
    label: 'Smart Casual',
    image: '/images/campaign/smart-editorial.webp',
    alt: 'Blue shirt against a warm stone wall',
    caption: 'From daylight to after hours.',
  },
  weekend: {
    label: 'Weekend',
    image: '/images/campaign/weekend-editorial.webp',
    alt: 'Striped shirt worn with sunglasses',
    caption: 'An easier pace.',
  },
};

export function OccasionEditorial() {
  return (
    <section className="edition-section" id="occasions" aria-labelledby="occasion-title">
      <div className="edition-section-heading">
        <h2 id="occasion-title">Shop by occasion</h2>
        <Link href="/shop" className="edition-text-link">All shirts <ArrowUpRight size={17} aria-hidden="true" /></Link>
      </div>
      <div className="edition-occasions">
        {Object.entries(occasionScenes).map(([slug, scene]) => (
          <Link key={slug} href={`/collections/${slug}`} className="edition-occasion">
            <div className="edition-occasion-image">
              <Image src={scene.image} alt={scene.alt} fill sizes="(max-width: 580px) 92vw, 30vw" />
            </div>
            <div className="edition-occasion-caption">
              <div><h3>{scene.label}</h3><p>{scene.caption}</p></div>
              <ArrowUpRight size={21} strokeWidth={1.4} aria-hidden="true" />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
