import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { ShopGrid } from '@/components/shop-grid';
import { occasions } from '@/lib/catalog';
import { getStorefrontProducts } from '@/lib/supabase/catalog-source';
export const dynamic = 'force-dynamic';
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{const {slug}=await params; const occasion=occasions.find(o=>o.slug===slug);return {title:occasion?.label??'Collection'};}
export default async function Collection({params}:{params:Promise<{slug:string}>}) {const {slug}=await params;const item=occasions.find(o=>o.slug===slug);if(!item)return notFound(); const products = await getStorefrontProducts(); return <><Header/><main><section className="shop-hero"><Image src={item.image} width={1400} height={900} unoptimized alt={`${item.label} collection photography`}/><div className="shop-hero-content"><span className="eyebrow eyebrow--gold">SHOP BY OCCASION</span><h1 className="display-heading">{item.label}</h1><p>{item.description}</p></div></section><div className="shop-page-content"><div className="breadcrumbs"><Link href="/shop">All shirts</Link><span>/</span><span>{item.label}</span></div><ShopGrid initialOccasion={item.slug} items={products.filter(p=>p.occasions.includes(item.slug))}/></div></main><Footer/></>}
