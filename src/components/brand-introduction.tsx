import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { MonogramStudy } from './monogram-study';

export function BrandIntroduction() {
  return (
    <section className="edition-story" aria-labelledby="brand-introduction-title">
      <div className="edition-story-copy">
        <p className="colombo-kicker">The HARLEN WEST Point of View</p>
        <h2 id="brand-introduction-title">Confidence,<br /><em>without the noise.</em></h2>
        <p>HARLEN WEST is a new menswear perspective taking shape in Sri Lanka. We believe a well-considered shirt should feel at home in every part of your day, from the office to wherever life takes you next.</p>
        <Link href="/about" className="edition-text-link">Discover our story <ArrowUpRight size={17} aria-hidden="true" /></Link>
        <Image className="edition-story-signature" src="/brand/signature-device-compact.png" width={480} height={116} sizes="102px" alt="" />
      </div>
      <MonogramStudy />
    </section>
  );
}
