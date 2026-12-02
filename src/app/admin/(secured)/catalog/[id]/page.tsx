import {MediaManager} from '@/components/admin/media-manager';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowLeft, ExternalLink, Plus } from 'lucide-react';
import { createAdminClient, requireStaff } from '@/lib/supabase/admin-server';
import { ProductFields } from '@/components/admin/catalog-fields';
import { SHIRT_SIZES } from '@/lib/supabase/catalog-validation';
import { addColorwayAction, addVariantAction, saveColorwayAction, saveVariantAction, setProductStateAction } from '../actions';

export const dynamic = 'force-dynamic';
type VariantRow = {id:string; size:string; sku:string; is_active:boolean};
type ColorRow = {id:string;name:string;hex:string;image_path:string;sort_order:number;is_active:boolean;product_variants:VariantRow[]};
type ProductRow = {
  id:string;slug:string;name:string;family:string;description:string;price_lkr:number;
  occasions:string[];is_featured:boolean;detail_image_path:string|null;
  is_published:boolean;archived_at:string|null;is_demo:boolean;updated_at:string;
};
const IMAGE_OPTIONS = [
  '/images/product-white.webp','/images/product-blue.webp','/images/product-navy.webp',
  '/images/product-sand.webp','/images/product-charcoal.webp','/images/product-sage.webp',
  '/images/product-stripe.webp','/images/product-pink.webp',
];
function StatusAction({productId, mode, label, danger=false}:{productId:string;mode:string;label:string;danger?:boolean}) {
  return <form action={setProductStateAction}><input type="hidden" name="product_id" value={productId}/><input type="hidden" name="mode" value={mode}/><button className={`hw-catalog-button ${danger?'hw-catalog-button--danger':''}`} type="submit">{label}</button></form>;
}
function ColorFields({productId, color}: {productId:string; color?:ColorRow}) {
  return <form action={color ? saveColorwayAction : addColorwayAction} className="hw-catalog-subform">
    <input type="hidden" name="product_id" value={productId}/>
    {color && <input type="hidden" name="colorway_id" value={color.id}/>}
    <div className="hw-catalog-color-grid">
      <label>Colour name <input required name="name" maxLength={70} defaultValue={color?.name ?? ''} placeholder="Ivory"/></label>
      <label>Swatch hex <input name="hex" required pattern="#[0-9A-Fa-f]{6}" defaultValue={color?.hex ?? '#F7F2E8'} placeholder="#F7F2E8"/></label>
      <label>Product photograph <input name="image_path" required list="hw-catalog-images" defaultValue={color?.image_path ?? '/images/product-white.webp'} placeholder="/images/product-white.webp"/></label>
      <label>Order <input name="sort_order" type="number" min="0" max="999" defaultValue={color?.sort_order ?? 0}/></label>
    </div>
    <div className="hw-catalog-form-actions"><label className="hw-catalog-check"><input type="checkbox" name="is_active" defaultChecked={color?.is_active ?? true}/> Active colourway</label><button className="hw-catalog-button hw-catalog-button--navy" type="submit">{color?'SAVE COLOUR':'ADD COLOUR'}</button></div>
  </form>;
}
function VariantFields({productId,colorId,variant}: {productId:string;colorId:string;variant?:VariantRow}) {
  return <form action={variant ? saveVariantAction : addVariantAction} className="hw-catalog-variant-form">
    <input type="hidden" name="product_id" value={productId}/><input type="hidden" name="colorway_id" value={colorId}/>
    {variant && <input type="hidden" name="variant_id" value={variant.id}/>}
    <label>Size <select name="size" defaultValue={variant?.size ?? 'M'}>{SHIRT_SIZES.map(size=><option key={size}>{size}</option>)}</select></label>
    <label>SKU <input name="sku" required maxLength={64} pattern="[A-Za-z0-9][A-Za-z0-9-]{2,63}" defaultValue={variant?.sku ?? ''} placeholder="HW-OXF-IVORY-M"/></label>
    <label className="hw-catalog-check"><input name="is_active" type="checkbox" defaultChecked={variant?.is_active ?? true}/> Active</label>
    <button className="hw-catalog-button" type="submit">{variant?'SAVE SKU':'ADD SIZE'}</button>
  </form>;
}
export default async function EditProduct({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<{error?:string;notice?:string}>}) {
  await requireStaff(['owner','manager']);
  const {id}=await params;
  if(!/^[A-Za-z0-9-]{2,90}$/.test(id)) notFound();
  const client=await createAdminClient();
  const [{data:product,error:productError},{data:colors,error:colorsError}]=await Promise.all([
    client.from('products').select('id,slug,name,family,description,price_lkr,occasions,is_featured,detail_image_path,is_published,archived_at,is_demo,updated_at').eq('id',id).maybeSingle(),
    client.from('product_colorways').select('id,name,hex,image_path,sort_order,is_active,product_variants(id,size,sku,is_active)').eq('product_id',id).order('sort_order'),
  ]);
  if(productError || colorsError) throw new Error('Could not load product details. Confirm the Phase 3C migration has been applied.');
  if(!product) notFound();
  const p=product as ProductRow;
  const colorList=(colors??[]) as ColorRow[];
  const activeSizes=colorList.filter(c=>c.is_active).flatMap(c=>c.product_variants.filter(v=>v.is_active)).length;
  const feedback=await searchParams;
  return <>
    <Link href="/admin/catalog" className="hw-catalog-back"><ArrowLeft size={15}/> BACK TO CATALOGUE</Link>
    <div className="hw-admin-page-head hw-catalog-product-head"><div><div className="hw-admin-eyebrow">CATALOGUE / PRODUCT EDITOR</div><h1>{p.name}</h1><p>SKU family {p.id} · {p.is_demo?'Concept/demo data':'Store catalogue record'}</p></div><div className="hw-catalog-header-actions"><span className={`hw-catalog-pill ${p.archived_at?'hw-catalog-pill--muted':p.is_published?'hw-catalog-pill--published':'hw-catalog-pill--draft'}`}>{p.archived_at?'ARCHIVED':p.is_published?'PUBLISHED':'DRAFT'}</span>{p.is_published && <Link href={`/shop/${p.slug}`} className="hw-catalog-button" target="_blank" rel="noopener noreferrer">VIEW IN SHOP <ExternalLink size={14}/></Link>}</div></div>
    {feedback.error && <p className="hw-catalog-feedback hw-catalog-feedback--error" role="alert">{feedback.error.slice(0,200)}</p>}
    {feedback.notice && <p className="hw-catalog-feedback" role="status">{feedback.notice.slice(0,200)}</p>}
    <section className="hw-admin-panel hw-catalog-editor-panel"><div className="hw-catalog-section-heading"><div><span className="hw-admin-eyebrow">01 / THE SHIRT</span><h2>Product details</h2></div><span>Update title, description, price and discovery options.</span></div><ProductFields product={p}/></section>
    <section className="hw-admin-panel hw-catalog-editor-panel"><div className="hw-catalog-section-heading"><div><span className="hw-admin-eyebrow">02 / COLOURWAYS & SIZES</span><h2>Build the variants.</h2></div><span>{colorList.length} colours · {activeSizes} active SKUs</span></div>
      <datalist id="hw-catalog-images">{IMAGE_OPTIONS.map(path=><option key={path} value={path}/>)}</datalist>
      <div className="hw-catalog-colors">{colorList.map(color=><article key={color.id} className="hw-catalog-color-card"><div className="hw-catalog-color-title"><div className="hw-catalog-color-image">{(color.image_path.startsWith('/images/') || color.image_path.startsWith('https://')) && <Image unoptimized src={color.image_path} fill sizes="64px" alt=""/>}</div><div><h3><span className="hw-catalog-swatch" style={{background:color.hex}}/> {color.name}</h3><p>{color.is_active?'Available for storefront':'Inactive; hidden from storefront'}</p></div></div>
        <ColorFields productId={p.id} color={color}/>
        <div className="hw-catalog-variants"><h4>Size variants & unique SKUs</h4>{color.product_variants.sort((a,b)=>SHIRT_SIZES.indexOf(a.size as typeof SHIRT_SIZES[number])-SHIRT_SIZES.indexOf(b.size as typeof SHIRT_SIZES[number])).map(v=><VariantFields key={v.id} productId={p.id} colorId={color.id} variant={v}/>)}
        <div className="hw-catalog-variant-add"><span className="hw-admin-eyebrow"><Plus size={13}/> ADD ANOTHER SIZE</span><VariantFields productId={p.id} colorId={color.id}/></div></div>
      </article>)}</div>
      <div className="hw-catalog-add-colour"><h3>Add a colourway</h3><p>Use a placeholder image until Supabase media uploads are available.</p><ColorFields productId={p.id}/></div>
    </section>
    <MediaManager productId={p.id} colors={colorList.map(c=>({id:c.id,name:c.name}))}/>
    <section className="hw-admin-panel hw-catalog-editor-panel"><div className="hw-catalog-section-heading"><div><span className="hw-admin-eyebrow">03 / VISIBILITY</span><h2>Publish with purpose.</h2></div></div><p className="hw-catalog-help">Publishing requires at least one active colourway and size. Archiving removes this product from shopping without deleting its records. New products start as drafts. Stock remains zero until the inventory phase.</p>
      <div className="hw-catalog-publish-actions">{p.archived_at ? <StatusAction productId={p.id} mode="restore" label="RESTORE AS DRAFT"/> : <><StatusAction productId={p.id} mode={p.is_published?'unpublish':'publish'} label={p.is_published?'UNPUBLISH PRODUCT':'PUBLISH PRODUCT'}/><StatusAction productId={p.id} mode="archive" label="ARCHIVE PRODUCT" danger/></>}</div>
    </section>
  </>;
}
