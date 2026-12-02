import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { ProductPurchase } from '@/components/product-purchase';
import { ProductCard } from '@/components/product-card';
import { getStorefrontProducts } from '@/lib/supabase/catalog-source';
export const dynamic = 'force-dynamic';
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{const {slug}=await params; const p = (await getStorefrontProducts()).find((x) => x.slug === slug);return {title:p?.name??'Product'};}
export default async function ProductPage({params,searchParams}:{params:Promise<{slug:string}>,searchParams:Promise<{colour?:string}>}){const {slug}=await params; const {colour}=await searchParams; const products = await getStorefrontProducts(); const p=products.find((x) => x.slug === slug);if(!p)return notFound();const related=products.filter(q=>q.id!==p.id&&(q.family===p.family||q.occasions.some(o=>p.occasions.includes(o)))).slice(0,4);
 return <><Header/><main id="storefront-main" className="product-page"><div className="breadcrumbs"><Link href="/shop">Shop</Link><span>/</span><span>{p.family}</span><span>/</span><span>{p.name}</span></div><ProductPurchase key={p.id + (colour ?? '')} product={p} initialColour={colour}/><section className="section-container related-section"><div className="section-heading"><div><span className="eyebrow">COMPLETE THE EDIT</span><h2 className="display-heading">You may also like.</h2></div><Link href="/shop" className="editorial-link">EXPLORE ALL <span aria-hidden="true">→</span></Link></div><div className="featured-grid">{related.map(r=><ProductCard key={r.id} product={r}/>)}</div></section></main><Footer/></>;
}
