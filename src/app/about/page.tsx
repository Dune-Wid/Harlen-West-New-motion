import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';

export const metadata = { title: 'Our Story' };

export default function About() {
  return (
    <><Header /><main className="edition-about" id="storefront-main">
      <div className="edition-about-photo">
        <Image src="/images/colombo/veranda.webp" alt="A sand shirt worn on a shaded veranda in the concept campaign" fill sizes="(max-width: 690px) 100vw, 52vw" preload />
        <small>Concept campaign imagery</small>
      </div>
      <div className="about-copy">
        <h1 className="display-heading">Confidence, without the noise.</h1>
        <p>HARLEN WEST is a menswear label taking shape in Sri Lanka, built around a confident silhouette and considered details.</p>
        <p>The first collection focuses on versatile shirts for the office, smart casual occasions, and weekends.</p>
        <Link href="/shop" className="edition-text-link">Discover the collection <ArrowUpRight size={18} aria-hidden="true" /></Link>
      </div>
    </main><Footer /></>
  );
}
