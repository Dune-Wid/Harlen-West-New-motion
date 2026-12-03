'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { occasionScenes } from '@/lib/occasion-scenes';

const occasions = Object.keys(occasionScenes) as (keyof typeof occasionScenes)[];

export function OccasionEditorial() {
  const [selected, setSelected] = useState<keyof typeof occasionScenes>('office');
  const scene = occasionScenes[selected];

  return (
    <section className="edition-section edition-lookbook" id="occasions" aria-labelledby="occasion-title">
      <div className="lookbook-intro">
        <div>
          <p className="colombo-kicker">The lookbook</p>
          <h2 id="occasion-title">A day in <em>Colombo.</em></h2>
        </div>
        <p>Choose an occasion to see how we’d wear it.</p>
      </div>
      <div className="lookbook-choices" role="group" aria-label="Choose a look">
        {occasions.map(occasion => (
          <button key={occasion} type="button" aria-pressed={selected === occasion} aria-controls="lookbook-scene" onClick={() => setSelected(occasion)}>
            {occasionScenes[occasion].label}
          </button>
        ))}
      </div>
      <div id="lookbook-scene" className="lookbook-scene">
        <div className="lookbook-photo">
          <Image key={scene.image} src={scene.image} alt={scene.alt} fill sizes="(max-width: 760px) 100vw, 62vw" />
        </div>
        <div className="lookbook-caption">
          <div key={selected} className="lookbook-copy">
            <p className="colombo-kicker">{scene.location}</p>
            <h3>{scene.label}</h3>
            <p>{scene.caption}</p>
          </div>
          <Link href={`/collections/${selected}`} className="edition-text-link">Shop {scene.label} <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </div>
      </div>
    </section>
  );
}
