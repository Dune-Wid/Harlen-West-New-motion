import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { occasionScenes } from './occasion-editorial';

export function CollectionCover({ title, scene, description }: {
  title: string;
  scene?: keyof typeof occasionScenes;
  description?: string;
}) {
  const image = scene ? occasionScenes[scene] : {
    image: '/images/campaign/portrait-blue.webp',
    alt: 'Blue shirt styled in warm architectural light',
  };

  return (
    <section className={`edition-cover ${scene ? `edition-cover--${scene}` : 'edition-cover--shop'}`}>
      <div className="edition-cover-copy">
        {scene && <Link href="/shop" className="edition-text-link">All shirts <ArrowUpRight size={16} aria-hidden="true" /></Link>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
        <a className="edition-text-link" href="#collection-products">Browse shirts <ArrowDown size={17} aria-hidden="true" /></a>
      </div>
      <div className="edition-cover-photo">
        <Image src={image.image} alt={image.alt} fill sizes="(max-width: 690px) 100vw, 55vw" preload />
        <small>Concept campaign imagery</small>
      </div>
    </section>
  );
}
