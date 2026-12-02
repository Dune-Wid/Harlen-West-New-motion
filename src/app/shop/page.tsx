import type {Metadata} from 'next';
import Image from 'next/image';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { ShopGrid } from '@/components/shop-grid';
import { getStorefrontProducts } from '@/lib/supabase/catalog-source';
export const metadata:Metadata={title:'The Collection'};
export const dynamic = 'force-dynamic';
export default async function Shop(){ const products = await getStorefrontProducts(); return <><Header/><main><section className="shop-hero"><Image src="/images/campaign-portrait.webp" width={1400} height={900} unoptimized alt="Model in a premium shirt by warm architectural columns"/><div className="shop-hero-content"><span className="eyebrow eyebrow--gold">THE COLLECTION</span><h1 className="display-heading">Shirts for<br/>every moment.</h1></div></section><div className="shop-page-content"><ShopGrid items={products}/></div></main><Footer/></>}
