import type { Metadata } from 'next';
import { StoreProvider } from '@/components/store-provider';
import { BagDrawer } from '@/components/bag-drawer';
import { CookieNotice } from '@/components/cookie-preferences';
import '@fontsource-variable/cormorant-garamond/wght.css';
import '@fontsource-variable/cormorant-garamond/wght-italic.css';
import '@fontsource-variable/dm-sans';
import './globals.css';
import './commerce.css';
import './motion-edition.css';

export const metadata: Metadata = {
  title: { default: 'HARLEN WEST | Tailored for Confidence', template: '%s | HARLEN WEST' },
  description: 'HARLEN WEST premium menswear — concept storefront. Timeless shirts, thoughtful details, modern confidence.',
  icons: [{ url: '/brand/signature-device.png', type: 'image/png' }],
  robots: { index: process.env.HW_ENABLE_INDEXING === 'true', follow: process.env.HW_ENABLE_INDEXING === 'true' }, // Enable indexing only after real catalogue and policies are confirmed.
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><StoreProvider>{children}<BagDrawer /><CookieNotice /></StoreProvider></body></html>;
}
