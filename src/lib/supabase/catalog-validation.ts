/** Pure input validation. All rules also have corresponding DB constraints where applicable. */
export const SHIRT_FAMILIES = ['Poplin', 'Oxford', 'Twill', 'Linen', 'Stripe'] as const;
export const SHIRT_SIZES = ['S', 'M', 'L', 'XL', 'XXL'] as const;
export const OCCASIONS = ['office', 'smart-casual', 'weekend'] as const;

export class CatalogInputError extends Error {}
function fail(message: string): never { throw new CatalogInputError(message); }
function stringField(form: FormData, key: string): string {
  const v = form.get(key);
  if (typeof v !== 'string') return '';
  return v.trim();
}
function required(form: FormData, key: string, max: number, label: string) {
  const value = stringField(form, key);
  if (!value || value.length > max) fail(`${label} is required (maximum ${max} characters).`);
  return value;
}
function bool(form: FormData, key: string) { return form.get(key) === 'on'; }
export function validId(value: string) {
  if (!/^[A-Za-z0-9-]{2,90}$/.test(value)) fail('Invalid product identifier.');
  return value;
}
export function validUuid(value: string) {
  if (!/^[a-f\d]{8}-[a-f\d]{4}-[1-8][a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i.test(value)) fail('Invalid colour or variant identifier.');
  return value;
}
export function validImagePath(value: string) {
  if (/^\/images\/[a-zA-Z0-9/_-]+\.(webp|png|jpg|jpeg|avif)$/.test(value) && !value.includes('..') && value.length <= 500) return value;
  // Only permit objects from our own public Supabase media bucket; prevent arbitrary remote images.
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (base && value.length <= 600) {
    try {
      const origin = new URL(base).origin;
      const uri = new URL(value);
      if (uri.origin === origin && /^\/storage\/v1\/object\/public\/harlen-product-media\/products\/[A-Za-z0-9/_-]+\.(jpg|jpeg|png|webp)$/.test(uri.pathname) && !uri.search && !uri.hash) return value;
    } catch {}
  }
  fail('Select a local /images/ file or a photo uploaded through HARLEN WEST Media.');
}

export function parseProduct(form: FormData) {
  const name = required(form, 'name', 120, 'Product name');
  const slug = required(form, 'slug', 100, 'URL slug').toLowerCase();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) fail('Slug must use lowercase letters, numbers and single hyphens.');
  const family = required(form, 'family', 20, 'Shirt family');
  if (!SHIRT_FAMILIES.includes(family as typeof SHIRT_FAMILIES[number])) fail('Choose a valid shirt family.');
  const description = stringField(form, 'description');
  if (description.length > 2000) fail('Description must be at most 2,000 characters.');
  const priceText = required(form, 'price_lkr', 9, 'Price');
  if (!/^\d+$/.test(priceText)) fail('Price must be a whole number of LKR.');
  const price = Number(priceText);
  if (!Number.isSafeInteger(price) || price < 1 || price > 10_000_000) fail('Price must be between LKR 1 and 10,000,000.');
  const occasions = form.getAll('occasions').filter((v): v is string => typeof v === 'string');
  if (new Set(occasions).size !== occasions.length || occasions.some(v => !OCCASIONS.includes(v as typeof OCCASIONS[number]))) fail('Invalid occasion selection.');
  const detail = stringField(form, 'detail_image_path');
  return {
    name, slug, family, description, price_lkr: price, occasions,
    is_featured: bool(form, 'is_featured'),
    detail_image_path: detail ? validImagePath(detail) : null,
  };
}
export function parseColor(form: FormData) {
  const name = required(form, 'name', 70, 'Colour name');
  const hex = required(form, 'hex', 7, 'Hex colour');
  if (!/^#[0-9A-Fa-f]{6}$/.test(hex)) fail('Colour must be a 6-digit hexadecimal value (e.g. #081F3A).');
  const image = validImagePath(required(form, 'image_path', 600, 'Image path'));
  const sortText = stringField(form, 'sort_order') || '0';
  if (!/^\d{1,3}$/.test(sortText)) fail('Colour sort order must be between 0 and 999.');
  return { name, hex, image_path: image, sort_order: Number(sortText), is_active: bool(form, 'is_active') };
}
export function parseVariant(form: FormData) {
  const size = required(form, 'size', 4, 'Size').toUpperCase();
  if (!SHIRT_SIZES.includes(size as typeof SHIRT_SIZES[number])) fail('Choose S, M, L, XL or XXL.');
  const sku = required(form, 'sku', 64, 'SKU').toUpperCase();
  if (!/^[A-Z0-9][A-Z0-9-]{2,63}$/.test(sku)) fail('SKU must be 3–64 uppercase letters, digits or hyphens.');
  return { size, sku, is_active: bool(form, 'is_active') };
}
