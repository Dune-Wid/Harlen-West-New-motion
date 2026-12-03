import Link from 'next/link';
import { CookieSettingsButton } from '@/components/cookie-preferences';
import { Footer } from '@/components/footer';
import { Header } from '@/components/header';

export const metadata = { title: 'Cookies & Browser Storage' };

export default function CookiesPage() {
  return (
    <><Header />
      <main className="section-container minimalist-page policy-page" id="storefront-main">
        <h1 className="display-heading">Cookies &amp; browser storage</h1>
        <div className="hw-policy-content">
          <h2>Essential storage</h2>
          <p>When you add a shirt to your bag, we use local storage in your browser to remember the item, colour, size and quantity. We also save your browser storage choice. Both stay on the device until you change them or clear the site’s browser data.</p>
          <h2>Optional storage</h2>
          <p>Choose <strong>Remember my lists</strong> to save your wishlist and shirt comparisons between visits. Choose <strong>Essential only</strong> to remove those lists from storage. You can still use both features while browsing until you reload or leave the site.</p>
          <h2>Staff sign-in and external services</h2>
          <p>The staff area uses authentication cookies to keep signed-in staff logged in. The storefront does not install advertising or analytics trackers. External services you visit through a link may have their own cookie controls.</p>
          <div className="policy-actions"><CookieSettingsButton /><Link className="edition-text-link" href="/privacy">Privacy notice</Link></div>
        </div>
      </main>
      <Footer />
    </>
  );
}
