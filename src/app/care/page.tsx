import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Footer } from '@/components/footer';
import { Header } from '@/components/header';

export const metadata = { title: 'Shirt Care Guide' };

export default function CarePage() {
  return (
    <><Header />
      <main className="section-container minimalist-page policy-page" id="storefront-main">
        <h1 className="display-heading">Shirt care</h1>
        <div className="hw-policy-content">
          <p>Start with the care label inside your shirt. It gives the washing, drying and ironing instructions for that garment.</p>
          <h2>Before washing</h2>
          <p>Empty any pockets, remove collar stays if fitted and unfasten the buttons. Separate light and dark shirts.</p>
          <h2>Drying and pressing</h2>
          <p>If the label allows air-drying, reshape the shirt while damp and hang it on a broad hanger. Check the label for the ironing temperature and test on the inside hem first.</p>
          <h2>Between wears</h2>
          <p>Give shirts room to hang. Before storing them for longer periods, make sure they are clean and fully dry.</p>
          <Link href="/contact" className="edition-text-link">Ask about a shirt <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
