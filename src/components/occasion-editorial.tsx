import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { occasionScenes } from '@/lib/occasion-scenes';

export function OccasionEditorial() {
  return (
    <section className="edition-section edition-lookbook" id="occasions" aria-labelledby="occasion-title">
      <div className="lookbook-intro">
        <h2 id="occasion-title">A day in <em>Colombo.</em></h2>
        <span className="colombo-kicker">The lookbook</span>
      </div>
      <div className="lookbook-grid">
        {Object.entries(occasionScenes).map(([slug, scene]) => (
          <article className="lookbook-card" key={slug}>
            <div className="lookbook-photo">
              <Image src={scene.portrait} alt={scene.alt} fill sizes="(max-width: 580px) 28vw, 30vw" />
            </div>
            <div className="lookbook-caption">
              <p className="colombo-kicker">{scene.location}</p>
              <h3>
                <Link href={`/collections/${slug}`} className="lookbook-link">
                  <span><span className="sr-only">Shop </span>{scene.label}</span>
                  <ArrowUpRight size={20} strokeWidth={1.6} aria-hidden="true" />
                </Link>
              </h3>
              <p className="lookbook-description">{scene.caption}</p>
            </div>
          </article>
        ))}
      </div>
      <p className="lookbook-concept">Concept campaign imagery</p>
    </section>
  );
}
