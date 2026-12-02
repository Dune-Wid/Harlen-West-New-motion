import { EditorialImageField } from '@/components/admin/editorial-image-field';
import { OCCASIONS, SHIRT_FAMILIES } from '@/lib/supabase/catalog-validation';
import { saveProductAction, createProductAction } from '@/app/admin/(secured)/catalog/actions';

export type EditableProduct = {
  id:string; slug:string; name:string; family:string; description:string;
  price_lkr:number; occasions:string[]; is_featured:boolean; detail_image_path:string|null;
  updated_at:string;
};

export function ProductFields({product}: {product?:EditableProduct}) {
  return <form action={product ? saveProductAction : createProductAction} className="hw-catalog-form">
    {product && <><input type="hidden" name="product_id" value={product.id}/><input type="hidden" name="revision" value={product.updated_at}/></>}
    <div className="hw-catalog-form-grid">
      <label>Product name <input name="name" required maxLength={120} defaultValue={product?.name ?? ''} placeholder="Signature Oxford"/></label>
      <label>Product URL slug <input name="slug" required maxLength={100} pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={product?.slug ?? ''} readOnly={!!product} placeholder="signature-oxford"/><small>{product ? 'Fixed after creation to protect existing links.' : 'Lowercase letters, numbers and hyphens.'}</small></label>
      <label>Shirt family <select name="family" required defaultValue={product?.family ?? 'Oxford'}>{SHIRT_FAMILIES.map(f=><option key={f}>{f}</option>)}</select></label>
      <label>Price (LKR) <input name="price_lkr" type="number" min="1" max="10000000" step="1" required defaultValue={product?.price_lkr ?? 6500}/></label>
      <label className="hw-catalog-field-full">Description <textarea name="description" maxLength={2000} rows={4} defaultValue={product?.description ?? ''} placeholder="Describe the fabric, cut, and feeling of the piece."/></label>
      <EditorialImageField currentSrc={product?.detail_image_path} />
    </div>
    <fieldset className="hw-catalog-fieldset"><legend>Shop by occasion</legend><div className="hw-catalog-checkboxes">
      {OCCASIONS.map(o=><label key={o}><input name="occasions" value={o} type="checkbox" defaultChecked={product?.occasions.includes(o) ?? false}/>{o === 'smart-casual' ? 'Smart Casual' : o[0].toUpperCase()+o.slice(1)}</label>)}
    </div></fieldset>
    <div className="hw-catalog-form-actions"><label className="hw-catalog-check"><input type="checkbox" name="is_featured" defaultChecked={product?.is_featured ?? false}/> Featured on homepage</label><button type="submit" className="hw-catalog-button hw-catalog-button--navy">{product ? 'SAVE CHANGES' : 'CREATE DRAFT PRODUCT'}</button></div>
  </form>;
}
