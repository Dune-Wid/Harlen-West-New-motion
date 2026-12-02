import {connection} from 'next/server';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import {commerceAdmin} from '@/lib/commerce/server';
export async function Footer(){
 await connection(); // Public support details must not be frozen into a static build.
 let email='',whatsapp='';
 if(process.env.SUPABASE_SECRET_KEY){try{const client=commerceAdmin();const {data}=await client.from('store_settings').select('contact_email,whatsapp_number').eq('id',1).single();email=data?.contact_email??'';whatsapp=data?.whatsapp_number??''}catch{}}
 const digits=whatsapp.replace(/[^0-9]/g,'');
 return <>
 <section className="service-line" aria-label="Customer support information"><div><span className="service-icon">01</span><span>DELIVERY DETAILS AT LAUNCH</span></div><div><span className="service-icon">02</span><span>FIND YOUR FIT</span></div><div><span className="service-icon">03</span><span>PERSONAL ASSISTANCE</span></div></section>
 <footer className="site-footer"><div className="footer-grid"><div className="footer-brand"><Link href="/" aria-label="HARLEN WEST homepage"><Image src="/brand/wordmark-ivory.png" width={290} height={35} unoptimized alt="HARLEN WEST"/></Link><p>Refined menswear for a life in motion.</p></div><div className="footer-links"><h3>SHOP</h3><Link href="/shop">All Shirts</Link><Link href="/collections/office">Office</Link><Link href="/collections/smart-casual">Smart Casual</Link><Link href="/collections/weekend">Weekend</Link></div><div className="footer-links"><h3>DISCOVER</h3><Link href="/about">Our Story</Link><Link href="/fit-guide">Fit Guide</Link><Link href="/wishlist">Wishlist</Link><Link href="/compare">Compare Shirts</Link><Link href="/bag">Shopping Bag</Link><Link href="/shipping">Delivery Information</Link><Link href="/returns">Returns & Exchanges</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/contact">Contact</Link></div><div className="footer-join"><span className="eyebrow">THE HARLEN WEST EDIT</span><h3 className="serif">A considered wardrobe.</h3><p>Campaigns, future collections and news — newsletter signup will be available at launch.</p><Link href="/shop" className="footer-discover">Explore the collection <ArrowUpRight size={17}/></Link>{email&&<a href={`mailto:${email}`}>Email customer support</a>}{digits&&<a href={`https://wa.me/${digits}`} target="_blank" rel="noopener noreferrer">WhatsApp HARLEN WEST</a>}</div></div>
 <div className="footer-end"><span>© {new Date().getFullYear()} HARLEN WEST. Concept storefront.</span><span>Concept imagery is illustrative · Orders enabled only after launch configuration</span></div></footer>
 </>}
