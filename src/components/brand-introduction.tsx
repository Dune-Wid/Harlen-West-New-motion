import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

/**
 * A restrained introduction to the label on the homepage.
 * The current monogram is intentionally an easily replaceable provisional asset.
 * No production/craftsmanship or historical claims are made here.
 */
export function BrandIntroduction() {
  return (
    <section className="brand-introduction" aria-labelledby="brand-introduction-title">
      <div className="brand-introduction__copy">
        <span className="eyebrow brand-introduction__eyebrow">THE HARLEN WEST POINT OF VIEW</span>
        <h2 id="brand-introduction-title" className="brand-introduction__title">
          Confidence,<br /><em>without the noise.</em>
        </h2>
        <p className="brand-introduction__description">
          HARLEN WEST is a new menswear perspective taking shape in Sri Lanka.
          We believe a well-considered shirt should feel at home in every part
          of your day — from the office to wherever life takes you next.
        </p>
        <Link className="brand-introduction__link" href="/about">
          DISCOVER OUR STORY <ArrowUpRight size={18} strokeWidth={1.4} aria-hidden="true" />
        </Link>
        <div className="brand-introduction__signature">
          <Image
            src="/brand/signature-device-compact.png"
            width={480}
            height={116}
            unoptimized
            alt="HARLEN WEST signature ribbon device"
          />
          <span>A signature in the details.</span>
        </div>
      </div>
      <div className="brand-introduction__visual" aria-label="HARLEN WEST monogram design study">
        <div className="brand-introduction__visual-border" aria-hidden="true" />
        <span className="brand-introduction__folio" aria-hidden="true">HW / 01</span>
        <Image
          src="/brand/monogram-study.png"
          width={700}
          height={700}
          unoptimized
          alt=""
          aria-hidden="true"
          className="brand-introduction__monogram"
        />
        <div className="brand-introduction__visual-caption">
          <span>THE SIGNATURE</span>
          <span>HARLEN WEST / MENSWEAR</span>
        </div>
      </div>
    </section>
  );
}
