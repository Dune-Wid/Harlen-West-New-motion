import { connection } from 'next/server';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { commerceAdmin } from '@/lib/commerce/server';
import { CookieSettingsButton } from './cookie-preferences';

const navigation = [
  { title: 'Shop', links: [['All shirts', '/shop'], ['Office', '/collections/office'], ['Smart Casual', '/collections/smart-casual'], ['Weekend', '/collections/weekend']] },
  { title: 'Explore', links: [['Our story', '/about'], ['Fit guide', '/fit-guide'], ['Wishlist', '/wishlist'], ['Compare shirts', '/compare'], ['Shopping bag', '/bag']] },
  { title: 'Customer care', links: [['Contact', '/contact'], ['Shirt care', '/care'], ['Delivery information', '/shipping'], ['Returns & exchanges', '/returns'], ['Privacy', '/privacy'], ['Terms', '/terms']] },
];

export async function Footer() {
  await connection();
  let email = '';
  let whatsapp = '';
  if (process.env.SUPABASE_SECRET_KEY) {
    try {
      const { data } = await commerceAdmin().from('store_settings').select('contact_email,whatsapp_number').eq('id', 1).single();
      email = data?.contact_email ?? '';
      whatsapp = data?.whatsapp_number?.replace(/[^0-9]/g, '') ?? '';
    } catch {
      // Contact details remain hidden until store settings can be read.
    }
  }

  return (
    <footer className="edition-footer">
      <div className="edition-footer-main">
        <div className="edition-footer-brand">
          <Link href="/" aria-label="HARLEN WEST home"><Image src="/brand/wordmark-ivory.png" alt="HARLEN WEST" width={290} height={35} unoptimized /></Link>
          <p>Refined menswear for a life in motion.</p>
          {email && <a href={`mailto:${email}`}>Email customer support <ArrowUpRight size={14} aria-hidden="true" /></a>}
          {whatsapp && <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer">WhatsApp HARLEN WEST <ArrowUpRight size={14} aria-hidden="true" /></a>}
        </div>
        {navigation.map(section => (
          <nav key={section.title} aria-label={`Footer: ${section.title}`}>
            <h2>{section.title}</h2>
            {section.links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
          </nav>
        ))}
      </div>
      <div className="edition-footer-end">
        <span>© {new Date().getFullYear()} HARLEN WEST</span>
        <div className="footer-privacy"><Link href="/cookies">Cookies &amp; browser storage</Link><CookieSettingsButton /></div>
      </div>
    </footer>
  );
}
