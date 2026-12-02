'use server';

import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createAdminClient, requireStaff } from '@/lib/supabase/admin-server';
import { CatalogInputError, parseColor, parseProduct, parseVariant, validId, validUuid } from '@/lib/supabase/catalog-validation';

type AdminClient = Awaited<ReturnType<typeof createAdminClient>>;

type Result = { destination: string; slug?: string };
function message(error: unknown) {
  if (error instanceof CatalogInputError) return error.message;
  if (error instanceof Error && error.message.startsWith('HW:')) return error.message.slice(3);
  const code = typeof error === 'object' && error !== null && 'code' in error ? String(error.code) : '';
  if (code === '23505') return 'That slug, colour name, size, or SKU is already in use.';
  if (code === '23514') return 'Database validation failed. Check the colour, size and publishing requirements.';
  if (code === '42501' || code === 'PGRST301') return 'Access denied. Sign in again and verify your staff permissions.';
  console.error('HARLEN WEST catalogue write failed', error);
  return 'The change could not be saved. Check your connection or server logs.';
}
function requireValue(form: FormData, key: string) {
  const value = form.get(key);
  if (typeof value !== 'string' || !value.trim()) throw new CatalogInputError(`Missing ${key}.`);
  return value.trim();
}
function editor(id: string) { return `/admin/catalog/${encodeURIComponent(id)}`; }
function success(destination: string, text: string) {
  return `${destination}${destination.includes('?') ? '&' : '?'}notice=${encodeURIComponent(text)}`;
}
function invalidDestination(form: FormData) {
  const maybeId = String(form.get('product_id') ?? '');
  if (/^[A-Za-z0-9-]{2,90}$/.test(maybeId)) return editor(maybeId);
  return '/admin/catalog/new';
}
async function execute(form: FormData, callback: (client: AdminClient) => Promise<Result>) {
  // Recheck on *every* server action; a protected page alone does not secure mutations.
  await requireStaff(['owner','manager']);
  const client = await createAdminClient(); // user-scoped cookies; RLS enforces role again.
  let result: Result | null = null;
  let errorMessage: string | null = null;
  try { result = await callback(client); }
  catch (error) { errorMessage = message(error); }
  if (errorMessage) {
    redirect(`${invalidDestination(form)}?error=${encodeURIComponent(errorMessage)}`);
  }
  revalidatePath('/admin/catalog');
  revalidatePath('/admin');
  revalidatePath('/shop');
  revalidatePath('/');
  revalidatePath('/collections/office');
  revalidatePath('/collections/smart-casual');
  revalidatePath('/collections/weekend');
  if (result?.slug) revalidatePath(`/shop/${result.slug}`);
  redirect(result!.destination);
}
function assertGood(error: {message: string; code?: string} | null) { if (error) throw error; }

const MEDIA_BUCKET = 'harlen-product-media';
const MAX_EDITORIAL_BYTES = 8 * 1024 * 1024;
type CheckedPhoto = {bytes: Uint8Array; extension: 'jpg' | 'png' | 'webp'; mime: string};

/** Never trust client-side accept/type: verify the received file signature on the server. */
async function checkEditorialPhoto(form: FormData): Promise<CheckedPhoto | null> {
  const incoming = form.get('detail_image_file');
  if (incoming == null || (incoming instanceof File && incoming.size === 0)) return null;
  if (!(incoming instanceof File)) throw new CatalogInputError('Select an image file from your computer.');
  if (incoming.size > MAX_EDITORIAL_BYTES) throw new CatalogInputError('The photograph must be under 8 MB.');
  if (!['image/jpeg','image/png','image/webp'].includes(incoming.type)) {
    throw new CatalogInputError('Choose a JPEG, PNG or WebP photograph.');
  }
  const bytes = new Uint8Array(await incoming.arrayBuffer());
  let extension: CheckedPhoto['extension'] | null = null;
  if (bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) extension = 'jpg';
  else if (bytes.length > 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a) extension = 'png';
  else if (bytes.length > 12 && String.fromCharCode(...bytes.subarray(0, 4)) === 'RIFF' && String.fromCharCode(...bytes.subarray(8, 12)) === 'WEBP') extension = 'webp';
  const mime = extension === 'jpg' ? 'image/jpeg' : extension ? `image/${extension}` : '';
  if (!extension || mime !== incoming.type) throw new CatalogInputError('The file is not a valid JPEG, PNG or WebP image.');
  return { bytes, extension, mime };
}

async function storeEditorialPhoto(client: AdminClient, productId: string, photo: CheckedPhoto) {
  const path = `products/${productId}/editorial/${randomUUID()}.${photo.extension}`;
  const {error} = await client.storage.from(MEDIA_BUCKET)
    .upload(path, photo.bytes, {contentType: photo.mime, upsert: false});
  if (error) throw new Error(`HW:Photograph upload failed: ${error.message}. Verify the Supabase Storage bucket and staff access.`);
  const publicUrl = client.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
  return {path, publicUrl};
}

async function cleanupPhoto(client: AdminClient, path: string) {
  const {error} = await client.storage.from(MEDIA_BUCKET).remove([path]);
  if (error) console.error('[HARLEN WEST] Unused image cleanup failed', {path, code:error.name});
}



export async function createProductAction(form: FormData) {
  await execute(form, async (client) => {
    const data = parseProduct(form);
    const photo = await checkEditorialPhoto(form); // Validate before creating the draft.
    const id = `HW-${randomUUID().slice(0, 12).toUpperCase()}`;
    const {error} = await client.from('products').insert({
      ...data, id, is_published: false, archived_at: null, is_demo: false,
    });
    assertGood(error);
    if (photo) {
      let uploaded: Awaited<ReturnType<typeof storeEditorialPhoto>> | null = null;
      try {
        uploaded = await storeEditorialPhoto(client, id, photo);
        const {error:saveError} = await client.from('products')
          .update({detail_image_path:uploaded.publicUrl}).eq('id',id);
        assertGood(saveError);
      } catch (error) {
        if (uploaded) await cleanupPhoto(client, uploaded.path);
        // The draft was already created: never conceal it or create a duplicate on retry.
        console.error('[HARLEN WEST] Draft image upload failed', error);
        return {destination:success(editor(id), 'Draft created but the photograph could not be saved. Choose it again here and select Save Changes.')};
      }
    }
    return {destination: success(editor(id), 'Draft created. Add at least one colour and size before publishing.')};
  });
}
export async function saveProductAction(form: FormData) {
  await execute(form, async (client) => {
    const id = validId(requireValue(form, 'product_id'));
    const revision = requireValue(form, 'revision');
    if (!/^\d{4}-\d{2}-\d{2}T/.test(revision)) throw new CatalogInputError('Invalid revision token. Refresh this page.');
    const {slug, ...fields} = parseProduct(form);
    const photo = await checkEditorialPhoto(form);
    let uploaded: Awaited<ReturnType<typeof storeEditorialPhoto>> | null = null;
    try {
      if (photo) {
        uploaded = await storeEditorialPhoto(client, id, photo);
        fields.detail_image_path = uploaded.publicUrl;
      }
      // Slug stays immutable; revision check prevents overwriting another editor's changes.
      const {data, error} = await client.from('products')
        .update(fields).eq('id', id).eq('updated_at', revision).select('id,slug').maybeSingle();
      assertGood(error);
      if (!data) throw new CatalogInputError('This product was changed elsewhere. Refresh and retry.');
      return {destination: success(editor(id), photo ? 'Product and photograph saved.' : 'Product details saved.'), slug: data.slug};
    } catch(error) {
      if (uploaded) await cleanupPhoto(client, uploaded.path);
      throw error;
    }
  });
}
export async function setProductStateAction(form: FormData) {
  await execute(form, async client => {
    const id = validId(requireValue(form, 'product_id'));
    const mode = requireValue(form, 'mode');
    if (!['publish', 'unpublish', 'archive', 'restore'].includes(mode)) throw new CatalogInputError('Unsupported product action.');
    const {data: current, error: readError} = await client.from('products')
      .select('id,slug,archived_at,is_published').eq('id', id).maybeSingle();
    assertGood(readError);
    if (!current) throw new CatalogInputError('Product not found.');
    if (mode === 'publish' && current.archived_at) throw new CatalogInputError('Restore archived products before publishing.');
    if (mode === 'publish') {
      const {data: colours, error: colourError} = await client.from('product_colorways')
        .select('id').eq('product_id',id).eq('is_active',true);
      assertGood(colourError);
      const colourIds = (colours??[]).map(c => c.id);
      if (colourIds.length === 0) throw new CatalogInputError('Create an active colourway before publishing.');
      const {count, error: variantError} = await client.from('product_variants')
        .select('id',{count:'exact',head:true}).in('colorway_id',colourIds).eq('is_active',true);
      assertGood(variantError);
      if (!count) throw new CatalogInputError('Add at least one active size/SKU before publishing.');
    }
    const fields = mode === 'publish' ? {is_published:true} : mode === 'unpublish' ? {is_published:false} :
      mode === 'archive' ? {is_published:false, archived_at:new Date().toISOString()} :
      {is_published:false, archived_at:null};
    const {error} = await client.from('products').update(fields).eq('id',id);
    assertGood(error);
    return {destination: success(editor(id), `Product ${mode === 'archive' ? 'archived' : mode === 'restore' ? 'restored as draft' : mode === 'publish' ? 'published' : 'unpublished'}.`),slug:current.slug};
  });
}
export async function addColorwayAction(form: FormData) {
  await execute(form, async client => {
    const id = validId(requireValue(form, 'product_id'));
    const {data:p,error:pError} = await client.from('products').select('id').eq('id',id).maybeSingle();
    assertGood(pError);
    if (!p) throw new CatalogInputError('Product not found.');
    const value = parseColor(form);
    const {error} = await client.from('product_colorways').insert({...value,product_id:id});
    assertGood(error);
    return {destination:success(editor(id),'Colourway added. Add its sizes and SKUs next.')};
  });
}
export async function saveColorwayAction(form: FormData) {
  await execute(form, async client => {
    const id = validId(requireValue(form,'product_id'));
    const colorId = validUuid(requireValue(form, 'colorway_id'));
    const {data: old, error: readError} = await client.from('product_colorways')
      .select('product_id').eq('id',colorId).maybeSingle();
    assertGood(readError);
    if (!old || old.product_id !== id) throw new CatalogInputError('Colour does not belong to this product.');
    const {error} = await client.from('product_colorways').update(parseColor(form)).eq('id',colorId).eq('product_id',id);
    assertGood(error);
    return {destination:success(editor(id),'Colourway saved.')};
  });
}
export async function addVariantAction(form: FormData) {
  await execute(form, async client => {
    const id = validId(requireValue(form,'product_id'));
    const colorId = validUuid(requireValue(form,'colorway_id'));
    const {data: color, error: colorError} = await client.from('product_colorways')
      .select('product_id').eq('id',colorId).maybeSingle();
    assertGood(colorError);
    if (!color || color.product_id !== id) throw new CatalogInputError('Colour does not belong to this product.');
    const value = parseVariant(form);
    const {error} = await client.from('product_variants').insert({...value,colorway_id:colorId});
    assertGood(error);
    return {destination:success(editor(id),'Size variant created with zero inventory.')};
  });
}
export async function saveVariantAction(form: FormData) {
  await execute(form, async client => {
    const id = validId(requireValue(form,'product_id'));
    const colorId = validUuid(requireValue(form,'colorway_id'));
    const variantId = validUuid(requireValue(form,'variant_id'));
    const {data: color, error: colorError} = await client.from('product_colorways')
      .select('product_id').eq('id',colorId).maybeSingle();
    assertGood(colorError);
    if (!color || color.product_id !== id) throw new CatalogInputError('Colour does not belong to this product.');
    const {data: variant, error: variantError} = await client.from('product_variants')
      .select('colorway_id').eq('id',variantId).maybeSingle();
    assertGood(variantError);
    if (!variant || variant.colorway_id !== colorId) throw new CatalogInputError('Variant does not belong to this colour.');
    const value = parseVariant(form);
    const {error} = await client.from('product_variants').update(value).eq('id',variantId).eq('colorway_id',colorId);
    assertGood(error);
    return {destination:success(editor(id),'Size and SKU saved.')};
  });
}
