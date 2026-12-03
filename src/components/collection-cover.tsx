import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { occasionScenes } from '@/lib/occasion-scenes';

export function CollectionCover({ title, accent, scene, description }: {
  title: string;
  accent?: string;
  scene?: keyof typeof occasionScenes;
  description?: string;
}) {
  const image = scene ? occasionScenes[scene] : {
    image: '/images/colombo/button-study.webp',
    alt: 'A pearl-coloured button and fine collar stitching on ivory shirting',
  };

  return (
    <section className={`edition-cover ${scene ? `edition-cover--${scene}` : 'edition-cover--shop'}`}>
      <div className="edition-cover-copy">
        {scene
          ? <Link href="/shop" className="edition-text-link edition-cover-back">All shirts <ArrowUpRight size={16} aria-hidden="true" /></Link>
          : <p className="colombo-kicker">HARLEN WEST menswear</p>}
        <h1>{title}{accent && <> <em>{accent}</em></>}</h1>
        {description && <p className="edition-cover-description">{description}</p>}
        <a className="edition-cover-browse" href="#collection-products">Browse shirts <ArrowDown size={17} aria-hidden="true" /></a>
      </div>
      <div className="edition-cover-photo">
        <Image src={image.image} alt={image.alt} fill sizes="(max-width: 690px) 100vw, 55vw" loading="eager" fetchPriority="high" />
        <small>Concept imagery</small>
      </div>
    </section>
  );
}
