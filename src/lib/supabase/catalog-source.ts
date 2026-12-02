/**
 * HARLEN WEST Phase 3A — storefront catalogue source.
 * Read-only, server-side Supabase integration and public stock availability.
 * No elevated Supabase keys are used or required.
 */
import { createClient } from '@supabase/supabase-js';
import { products as demoProducts } from '@/lib/catalog';
import type { Product, ShirtColor, ShirtFamily, Occasion } from '@/lib/catalog';

const families = new Set<string>(['Poplin', 'Oxford', 'Twill', 'Linen', 'Stripe']);
const occasions = new Set<string>(['office', 'smart-casual', 'weekend']);
const allowedSizes = ['S', 'M', 'L', 'XL', 'XXL'];
export const catalogSource = process.env.HW_CATALOG_SOURCE === 'supabase' ? 'supabase' : 'demo';

type ProductRow = {
  id: string; slug: string; name: string; family: string; description: string;
  price_lkr: number; occasions: string[]; is_featured: boolean;
  detail_image_path: string | null;
};
type ColorRow = { id: string; product_id: string; name: string; hex: string; image_path: string; sort_order: number };
type MediaRow = {colorway_id:string;storage_path:string;sort_order:number};
type AvailabilityRow={variant_id:string;available:boolean};
type VariantRow = { id:string; colorway_id: string; size: string };

function readClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error('HW_CATALOG_SOURCE=supabase requires NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local.');
  }
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function getStorefrontProducts(): Promise<Product[]> {
  if (catalogSource === 'demo') return demoProducts;

  const client = readClient();
  // RLS filters unpublished product rows and their related colourways/variants.
  // Do not query inventory_levels or sensitive order/customer tables from storefront code.
  const [productResult, colorResult, variantResult, mediaResult, availabilityResult] = await Promise.all([
    client.from('products').select('id,slug,name,family,description,price_lkr,occasions,is_featured,detail_image_path').eq('is_published', true).order('name'),
    client.from('product_colorways').select('id,product_id,name,hex,image_path,sort_order').order('sort_order'),
    client.from('product_variants').select('id,colorway_id,size').eq('is_active', true),
    client.from('product_media').select('colorway_id,storage_path,sort_order').eq('is_active',true).order('sort_order'),
    client.from('hw_public_availability').select('variant_id,available'),
  ]);
  for (const [label, result] of [['products', productResult], ['colourways', colorResult], ['variants', variantResult], ['media',mediaResult],['availability',availabilityResult]] as const) {
    if (result.error && !(['media','availability'].includes(label) && ['PGRST205','42P01'].includes(result.error.code))) throw new Error(`Supabase ${label} read failed: ${result.error.message}`);
  }

  const rawProducts = (productResult.data ?? []) as ProductRow[];
  const colors = (colorResult.data ?? []) as ColorRow[];
  const variants = (variantResult.data ?? []) as VariantRow[];
  const media=(mediaResult.data ?? []) as MediaRow[];
  const availability=(availabilityResult.data ?? []) as AvailabilityRow[];
  const availableById=new Map(availability.map(row=>[row.variant_id,row.available]));
  const sizesByColor = new Map<string, Set<string>>();
  const variantsByColor = new Map<string,Record<string,string>>();
  for (const v of variants) {
    if (!allowedSizes.includes(v.size)) continue;
    const set = sizesByColor.get(v.colorway_id) ?? new Set<string>();
    set.add(v.size);
    sizesByColor.set(v.colorway_id, set);
    variantsByColor.set(v.colorway_id,{...(variantsByColor.get(v.colorway_id)??{}),[v.size]:v.id});
  }

  return rawProducts.flatMap((row): Product[] => {
    if (!families.has(row.family) || !Number.isInteger(row.price_lkr) || row.price_lkr <= 0) return [];
    const ownColors = colors.filter((c) => c.product_id === row.id && sizesByColor.has(c.id));
    if (!ownColors.length) return []; // Avoid rendering an unusable product purchase selector.
    const colorMap: ShirtColor[] = ownColors.map((c) => {
      const gallery = media.filter(m=>m.colorway_id===c.id).map(m=>client.storage.from('harlen-product-media').getPublicUrl(m.storage_path).data.publicUrl);
      return {name:c.name, hex:c.hex, image:gallery[0]??c.image_path, variants:variantsByColor.get(c.id)??{}, availability:Object.fromEntries(Object.entries(variantsByColor.get(c.id)??{}).map(([size,id])=>[size,availableById.get(id)===true])), media:gallery};
    });
    const sizes = allowedSizes.filter((s) => ownColors.some((c) => sizesByColor.get(c.id)?.has(s)));
    const validOccasions = (Array.isArray(row.occasions) ? row.occasions : [])
      .filter((o): o is Occasion => occasions.has(o));
    return [{
      id: row.id, slug: row.slug, name: row.name,
      family: row.family as ShirtFamily,
      description: row.description,
      priceLkr: row.price_lkr,
      colors: colorMap,
      sizes, occasions: validOccasions,
      featured: row.is_featured,
      ...(row.detail_image_path ? {detailImage: row.detail_image_path} : {}),
    }];
  });
}

export async function getStorefrontProductBySlug(slug: string): Promise<Product | undefined> {
  // Keep a single mapping contract for every storefront page; a filtered DB query
  // can replace this once the catalogue grows beyond launch size.
  const list = await getStorefrontProducts();
  return list.find((product) => product.slug === slug);
}
