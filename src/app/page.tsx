import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { ProductCard } from '@/components/product-card';
import { BrandIntroduction } from '@/components/brand-introduction';
import { CampaignHero } from '@/components/campaign-hero';
import { OccasionEditorial } from '@/components/occasion-editorial';
import { getStorefrontProducts } from '@/lib/supabase/catalog-source';

export const dynamic = 'force-dynamic';
export default async function Home(){
  const featuredProducts = (await getStorefrontProducts()).filter((product) => product.featured).slice(0, 4);
  return <div className="homepage-shell new-homepage">
  <Header onHero/>
  <main>
    <CampaignHero />
    <div className="brand-signature-strip" aria-label="HARLEN WEST brand values"><span>MODERN MENSWEAR</span><span className="brand-signature-cross">✳</span><span>CONSIDERED DETAIL</span><span className="brand-signature-cross">✳</span><span>QUIET CONFIDENCE</span><span className="brand-signature-cross">✳</span><span>MADE FOR YOUR MOMENTS</span></div>
    <OccasionEditorial/>
    <section className="cinema-interlude" aria-label="HARLEN WEST statement"><span className="cinema-interlude-index">HARLEN WEST — MENSWEAR</span><p>THE EVERYDAY, <em>CONSIDERED.</em></p><span className="cinema-interlude-line"/></section>
    <section className="essentials section-container cinema-essentials" aria-labelledby="essentials-title"><div className="section-heading"><div><span className="eyebrow eyebrow--gold">THE CURATED EDIT / 001</span><h2 className="display-heading" id="essentials-title">THE MODERN<br/><em>ESSENTIALS.</em></h2></div><div className="cinema-essentials-side"><p>Considered shirts, effortless choices. Start with the essentials.</p><Link href="/shop" className="editorial-link">SHOP ALL SHIRTS <ArrowRight size={19} strokeWidth={1.2}/></Link></div></div><div className="featured-grid">{featuredProducts.map(product=><ProductCard key={product.id} product={product}/>)}</div><div className="cinema-essentials-note">CONCEPT COLLECTION · PRODUCT PHOTOGRAPHY AND SPECIFICATIONS TO BE CONFIRMED</div></section>
    <section className="cinema-craft" aria-labelledby="craft-title"><div className="cinema-craft-visual"><Image src="/images/campaign/craft-detail-v8.webp" alt="Close-up concept photograph of a shirt collar and detailed construction" fill sizes="(max-width: 820px) 100vw, 54vw"/><div className="cinema-craft-visual-label">THE DETAILS, UP CLOSE. <span>01 — 03</span></div></div><div className="cinema-craft-body"><span className="eyebrow eyebrow--gold">THE ART OF GETTING DRESSED</span><h2 className="display-heading" id="craft-title">THE FINER<br/><em>DETAILS.</em></h2><p>Sometimes the smallest things make the strongest impression. The structure of a collar. The way fabric falls. The feeling of finding your fit.</p><Link href="/fit-guide" className="editorial-link editorial-link--light">EXPLORE THE FIT GUIDE <ArrowUpRight size={19}/></Link><span className="cinema-craft-small">FORM. FEEL. PRESENCE.</span></div></section>
    <BrandIntroduction />
    <section className="cinema-lookbook" aria-labelledby="lookbook-title">
      <div className="cinema-lookbook-heading">
        <span className="eyebrow eyebrow--gold">A STUDY IN EVERYDAY STYLE</span>
        <h2 className="display-heading" id="lookbook-title">BEYOND THE<br/><em>DRESS CODE.</em></h2>
        <p>A wardrobe should move with you — from workdays to the unexpected.</p>
      </div>
      <div className="cinema-lookbook-frames">
        <div className="cinema-lookbook-frame cinema-lookbook-frame--large">
          <Image src="/images/campaign/portrait-white.webp" alt="Cinematic white-shirt study beside warm stone architecture" fill sizes="(max-width: 760px) 95vw, 56vw"/>
          <span>HARLEN WEST / 2026 CAMPAIGN STUDY</span>
        </div>
        <div className="cinema-lookbook-frame cinema-lookbook-frame--small">
          <Image src="/images/campaign/portrait-blue.webp" alt="Blue-shirt styling in natural late-afternoon light" fill sizes="(max-width: 760px) 46vw, 28vw"/>
          <span>THE FREEDOM TO BE YOURSELF</span>
        </div>
        <div className="cinema-lookbook-frame cinema-lookbook-frame--third">
          <Image src="/images/campaign/weekend-editorial.webp" alt="Striped-shirt weekend portrait with sunglasses in a shaded architectural setting" fill sizes="(max-width: 760px) 46vw, 28vw"/>
          <span>THE WEEKEND, REIMAGINED</span>
        </div>
      </div>
    </section>
    <section className="cinema-final" aria-label="Explore HARLEN WEST"><Image src="/images/campaign/hero-main.webp" alt="Cinematic HARLEN WEST shirt campaign portrait" fill sizes="100vw"/><div className="cinema-final-overlay"/><div className="cinema-final-copy"><span>HARLEN WEST — THE NEW WARDROBE</span><h2>YOUR NEXT<br/><em>CHAPTER.</em></h2><Link href="/shop" className="campaign-primary-cta">EXPLORE THE COLLECTION <ArrowUpRight size={19}/></Link></div><span className="cinema-final-index">HW / 001</span></section>
  </main>
  <Footer/>
 </div> }
