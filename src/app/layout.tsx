import type { Metadata } from 'next';
import { StoreProvider } from '@/components/store-provider';
import { BagDrawer } from '@/components/bag-drawer';
import { MotionEnhancements } from '@/components/motion-enhancements';
import './globals.css';
import './cinematic.css';
import './commerce.css';
import './editorial-polish.css';

export const metadata: Metadata = {
  title: { default: 'HARLEN WEST | Tailored for Confidence', template: '%s | HARLEN WEST' },
  description: 'HARLEN WEST premium menswear — concept storefront. Timeless shirts, thoughtful details, modern confidence.',
  robots: { index: process.env.HW_ENABLE_INDEXING === 'true', follow: process.env.HW_ENABLE_INDEXING === 'true' }, // Enable indexing only after real catalogue and policies are confirmed.
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><StoreProvider><MotionEnhancements />{children}<BagDrawer /></StoreProvider></body></html>;
}
