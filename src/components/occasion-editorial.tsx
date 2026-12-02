import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

const cards = [
  {label:'Office',slug:'office',figure:'01',eyebrow:'THE MODERN PROFESSIONAL',caption:'For the days you mean business.',tag:'COMPOSED. CONSIDERED. CONFIDENT.',image:'/images/campaign/office-editorial.webp',alt:'Pale shirt with tailored trousers in architectural afternoon light'},
  {label:'Smart Casual',slug:'smart-casual',figure:'02',eyebrow:'THE EVERYDAY EDIT',caption:'Polished, without trying too hard.',tag:'FROM DAYLIGHT TO AFTER HOURS.',image:'/images/campaign/smart-editorial.webp',alt:'Relaxed blue shirt in a warm urban setting'},
  {label:'Weekend',slug:'weekend',figure:'03',eyebrow:'THE OFF-DUTY WARDROBE',caption:'Less structure. More living.',tag:'UNWIND, WITHOUT UNDOING.',image:'/images/campaign/weekend-editorial.webp',alt:'Relaxed striped shirt worn with sunglasses'},
] as const;

export function OccasionEditorial(){return <section className="occasion-editorial" id="occasions" aria-labelledby="occasion-editorial-title">
  <div className="occasion-intro"><div className="occasion-intro-copy"><span className="eyebrow eyebrow--gold">THREE WAYS TO SHOW UP</span><h2 className="display-heading" id="occasion-editorial-title">SHIRTS FOR<br/><em>EVERY OCCASION.</em></h2></div><p>Different days call for different kinds of confidence. Find the edit that feels like you.</p></div>
  <div className="occasion-editorial-grid">
   {cards.map(card=><Link key={card.slug} href={`/collections/${card.slug}`} className={`occasion-scene occasion-scene--${card.slug}`} aria-label={`Shop ${card.label} shirts`}>
    <div className="occasion-scene-image"><Image src={card.image} alt={card.alt} fill sizes="(max-width: 760px) 100vw, (max-width: 1200px) 50vw, 33vw"/></div>
    <div className="occasion-scene-scrim"/>
    <span className="occasion-scene-index">CHAPTER {card.figure} / 03</span>
    <div className="occasion-scene-copy"><span className="occasion-scene-eyebrow">{card.eyebrow}</span><h3>{card.label}</h3><p>{card.caption}</p><span className="occasion-scene-action">DISCOVER THE EDIT <ArrowUpRight size={17}/></span></div>
    <span className="occasion-scene-bottom">{card.tag}</span>
   </Link>)}
  </div>
 </section>}
