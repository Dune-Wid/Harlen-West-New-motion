import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { occasionScenes } from '@/lib/occasion-scenes';

export function OccasionEditorial() {
  return (
    <section className="edition-section edition-lookbook" id="occasions" aria-labelledby="occasion-title">
      <div className="lookbook-intro">
        <span className="colombo-kicker">The lookbook</span>
        <h2 id="occasion-title">A day in <em>Colombo.</em></h2>
      </div>
      <div className="lookbook-grid">
        {Object.entries(occasionScenes).map(([slug, scene]) => (
          <article className="lookbook-card" key={slug}>
            <p className="lookbook-stop"><time>{scene.time}</time><span>{scene.location}</span></p>
            <div className="lookbook-photo">
              <Image src={scene.portrait} alt={scene.alt} fill sizes="(max-width: 580px) 33vw, 38vw" />
            </div>
            <div className="lookbook-caption">
              <span className="lookbook-sample" aria-hidden="true"><Image src={scene.detail} alt="" fill sizes="100px" /></span>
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
