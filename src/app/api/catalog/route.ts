import {NextResponse} from 'next/server';
import {getStorefrontProducts} from '@/lib/supabase/catalog-source';
export const dynamic='force-dynamic';
export async function GET(){try{const data=await getStorefrontProducts();return NextResponse.json(data,{headers:{'Cache-Control':'no-store'}})}catch{return NextResponse.json({error:'Catalogue temporarily unavailable'},{status:503})}}
