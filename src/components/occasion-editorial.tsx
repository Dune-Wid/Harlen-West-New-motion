import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

export const occasionScenes = {
  office: {
    label: 'Office', location: 'At the atelier',
    image: '/images/colombo/atelier.webp',
    alt: 'An ivory shirt worn with pleated trousers beside timber shutters',
    caption: 'An open collar and a clean pleat for the working day.',
  },
  'smart-casual': {
    label: 'Smart Casual', location: 'The afternoon gallery',
    image: '/images/colombo/gallery.webp',
    alt: 'A man adjusting a sky-blue cuff in a sunlit concrete gallery',
    caption: 'Pale blue shirting with dark trousers for an afternoon in the city.',
  },
  weekend: {
    label: 'Weekend', location: 'On the veranda',
    image: '/images/colombo/veranda.webp',
    alt: 'A man in a sand shirt and ivory trousers seated on a shaded veranda',
    caption: 'A sand shirt worn loose, with sleeves turned back.',
  },
};

export function OccasionEditorial() {
  return (
    <section className="edition-section edition-lookbook" id="occasions" aria-labelledby="occasion-title">
      <div className="lookbook-intro">
        <p className="colombo-kicker">The lookbook</p>
        <h2 id="occasion-title">A day in <em>Colombo.</em></h2>
        <p>Three ways to wear the shirt collection, from the first meeting to a quiet weekend.</p>
        <Link href="/shop" className="edition-text-link">Shop all shirts <ArrowUpRight size={16} aria-hidden="true" /></Link>
      </div>
      <div className="lookbook-plates">
        {Object.entries(occasionScenes).map(([slug, scene]) => (
          <figure key={slug} className="lookbook-plate">
            <Link href={`/collections/${slug}`}>
              <div className="lookbook-photo"><Image src={scene.image} alt={scene.alt} fill sizes="(max-width: 760px) 100vw, 62vw" /></div>
              <figcaption>
                <div><small>{scene.location}</small><h3>{scene.label}</h3><p>{scene.caption}</p></div>
                <ArrowUpRight size={24} strokeWidth={1.4} aria-hidden="true" />
              </figcaption>
            </Link>
          </figure>
        ))}
      </div>
    </section>
  );
}
