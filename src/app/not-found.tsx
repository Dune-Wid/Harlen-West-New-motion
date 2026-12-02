import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="not-found" id="storefront-main">
      <Image src="/brand/wordmark-navy.png" alt="HARLEN WEST" width={220} height={27} unoptimized />
      <h1 className="display-heading">A different path.</h1>
      <p>We couldn&apos;t find that page.</p>
      <Link href="/shop" className="button button--dark">Back to the collection <ArrowUpRight size={18} aria-hidden="true" /></Link>
    </main>
  );
}
